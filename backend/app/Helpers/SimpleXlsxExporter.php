<?php

namespace App\Helpers;

use ZipArchive;

/**
 * Generator file Excel (.xlsx / Office Open XML) ringan tanpa dependency eksternal.
 * Menghasilkan spreadsheet rapi dengan judul laporan, header merah PMI, border,
 * lebar kolom proporsional, format Rupiah, dan proteksi CSV/Excel formula injection.
 */
class SimpleXlsxExporter
{
    public static function sanitizeText(?string $value): string
    {
        $str = trim((string) ($value ?? ''));
        // Hapus karakter kontrol XML yang tidak valid
        $str = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', '', $str) ?? '';
        // Cegah Excel Formula Injection (=, +, -, @)
        if ($str !== '' && preg_match('/^[=+\-@]/', $str)) {
            $str = "'" . $str;
        }
        return $str;
    }

    private static function xmlEscape(string $value): string
    {
        return htmlspecialchars($value, ENT_XML1 | ENT_QUOTES, 'UTF-8');
    }

    /**
     * Bangun file .xlsx dan kembalikan binary string-nya.
     *
     * @param string $title Judul laporan di baris 1
     * @param string $subtitle Subjudul periode & waktu cetak di baris 2
     * @param array<int, array{date:string,nama:string,wa:string,nominal:int,status:string,keterangan:string}> $rows
     * @param array{total_verified:int,count_verified:int,total_pending:int,count_pending:int,total_all:int,count_all:int} $summary
     */
    public static function buildDonationReport(
        string $title,
        string $subtitle,
        array $rows,
        array $summary
    ): string {
        $sheetXml = self::buildSheetXml($title, $subtitle, $rows, $summary);

        $tempFile = tempnam(sys_get_temp_dir(), 'pmi_xlsx_');
        if ($tempFile === false) {
            throw new \RuntimeException('Gagal membuat file sementara untuk export Excel.');
        }

        $zip = new ZipArchive();
        if ($zip->open($tempFile, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            @unlink($tempFile);
            throw new \RuntimeException('Gagal membuka arsip XLSX.');
        }

        $zip->addFromString('[Content_Types].xml', self::contentTypesXml());
        $zip->addFromString('_rels/.rels', self::rootRelsXml());
        $zip->addFromString('xl/workbook.xml', self::workbookXml());
        $zip->addFromString('xl/_rels/workbook.xml.rels', self::workbookRelsXml());
        $zip->addFromString('xl/styles.xml', self::stylesXml());
        $zip->addFromString('xl/worksheets/sheet1.xml', $sheetXml);
        $zip->close();

        $binary = file_get_contents($tempFile);
        @unlink($tempFile);

        if ($binary === false) {
            throw new \RuntimeException('Gagal membaca hasil file XLSX.');
        }

        return $binary;
    }

    private static function strCell(string $ref, string $text, int $style): string
    {
        $escaped = self::xmlEscape(self::sanitizeText($text));
        return "<c r=\"{$ref}\" t=\"inlineStr\" s=\"{$style}\"><is><t xml:space=\"preserve\">{$escaped}</t></is></c>";
    }

    private static function numCell(string $ref, int|float $num, int $style): string
    {
        return "<c r=\"{$ref}\" s=\"{$style}\"><v>{$num}</v></c>";
    }

    private static function buildSheetXml(
        string $title,
        string $subtitle,
        array $rows,
        array $summary
    ): string {
        $xmlRows = [];

        // Baris 1: Judul Utama (merge A1:G1)
        $xmlRows[] = '<row r="1" ht="28" customHeight="1">'
            . self::strCell('A1', $title, 1)
            . '<c r="B1" s="1"/><c r="C1" s="1"/><c r="D1" s="1"/><c r="E1" s="1"/><c r="F1" s="1"/><c r="G1" s="1"/>'
            . '</row>';

        // Baris 2: Subjudul Periode & Tanggal Cetak (merge A2:G2)
        $xmlRows[] = '<row r="2" ht="20" customHeight="1">'
            . self::strCell('A2', $subtitle, 2)
            . '<c r="B2" s="2"/><c r="C2" s="2"/><c r="D2" s="2"/><c r="E2" s="2"/><c r="F2" s="2"/><c r="G2" s="2"/>'
            . '</row>';

        // Baris 3: Spasi kosong
        $xmlRows[] = '<row r="3" ht="10" customHeight="1"/>';

        // Baris 4: Header Tabel (Merah PMI, Teks Putih Bold)
        $headers = [
            'A' => 'No',
            'B' => 'Tanggal',
            'C' => 'Nama Donatur',
            'D' => 'No. WhatsApp',
            'E' => 'Nominal (Rp)',
            'F' => 'Status',
            'G' => 'Keterangan',
        ];
        $headerCells = '';
        foreach ($headers as $col => $label) {
            $headerCells .= self::strCell("{$col}4", $label, 3);
        }
        $xmlRows[] = '<row r="4" ht="26" customHeight="1">' . $headerCells . '</row>';

        // Baris Data (mulai baris 5)
        $rowNum = 5;
        if (count($rows) === 0) {
            $xmlRows[] = '<row r="5" ht="24" customHeight="1">'
                . self::strCell('A5', 'Belum ada data donasi pada periode ini.', 5)
                . '<c r="B5" s="5"/><c r="C5" s="5"/><c r="D5" s="5"/><c r="E5" s="5"/><c r="F5" s="5"/><c r="G5" s="5"/>'
                . '</row>';
            $emptyMerge = '<mergeCell ref="A5:G5"/>';
            $rowNum = 6;
        } else {
            $emptyMerge = '';
            foreach ($rows as $idx => $don) {
                $isAlt = ($idx % 2 === 1);
                $centerStyle = $isAlt ? 7 : 4;
                $leftStyle = $isAlt ? 8 : 5;
                $currencyStyle = $isAlt ? 9 : 6;
                $statusLabel = ($don['status'] ?? '') === 'Selesai' ? 'Terverifikasi' : 'Menunggu Verifikasi';

                $cells = self::numCell("A{$rowNum}", $idx + 1, $centerStyle)
                    . self::strCell("B{$rowNum}", (string) ($don['date'] ?? '-'), $leftStyle)
                    . self::strCell("C{$rowNum}", (string) ($don['nama'] ?: 'Hamba Allah'), $leftStyle)
                    . self::strCell("D{$rowNum}", (string) ($don['wa'] ?: '-'), $centerStyle)
                    . self::numCell("E{$rowNum}", (int) ($don['nominal'] ?? 0), $currencyStyle)
                    . self::strCell("F{$rowNum}", $statusLabel, $centerStyle)
                    . self::strCell("G{$rowNum}", (string) ($don['keterangan'] ?: '-'), $leftStyle);

                $xmlRows[] = "<row r=\"{$rowNum}\" ht=\"22\" customHeight=\"1\">{$cells}</row>";
                $rowNum++;
            }
        }

        // 1 baris kosong sebelum ringkasan
        $xmlRows[] = "<row r=\"{$rowNum}\" ht=\"12\" customHeight=\"1\"/>";
        $rowNum++;

        // Ringkasan Total
        $summaryRows = [
            [
                'label' => 'TOTAL TERVERIFIKASI (SELESAI)',
                'amount' => $summary['total_verified'],
                'count' => $summary['count_verified'] . ' transaksi',
                'labelStyle' => 10,
                'amountStyle' => 11,
                'countStyle' => 10,
            ],
            [
                'label' => 'TOTAL MENUNGGU VERIFIKASI',
                'amount' => $summary['total_pending'],
                'count' => $summary['count_pending'] . ' transaksi',
                'labelStyle' => 12,
                'amountStyle' => 13,
                'countStyle' => 12,
            ],
            [
                'label' => 'TOTAL KESELURUHAN',
                'amount' => $summary['total_all'],
                'count' => $summary['count_all'] . ' transaksi',
                'labelStyle' => 14,
                'amountStyle' => 15,
                'countStyle' => 14,
            ],
        ];

        $summaryMerges = '';
        foreach ($summaryRows as $sRow) {
            $ls = $sRow['labelStyle'];
            $as = $sRow['amountStyle'];
            $cs = $sRow['countStyle'];
            $xmlRows[] = "<row r=\"{$rowNum}\" ht=\"24\" customHeight=\"1\">"
                . self::strCell("A{$rowNum}", $sRow['label'], $ls)
                . "<c r=\"B{$rowNum}\" s=\"{$ls}\"/><c r=\"C{$rowNum}\" s=\"{$ls}\"/><c r=\"D{$rowNum}\" s=\"{$ls}\"/>"
                . self::numCell("E{$rowNum}", (int) $sRow['amount'], $as)
                . self::strCell("F{$rowNum}", $sRow['count'], $cs)
                . "<c r=\"G{$rowNum}\" s=\"{$cs}\"/>"
                . '</row>';
            $summaryMerges .= "<mergeCell ref=\"A{$rowNum}:D{$rowNum}\"/><mergeCell ref=\"F{$rowNum}:G{$rowNum}\"/>";
            $rowNum++;
        }

        $mergeCount = 2 + ($emptyMerge ? 1 : 0) + (count($summaryRows) * 2);

        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            . '<sheetViews><sheetView workbookViewId="0"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
            . '<cols>'
            . '<col min="1" max="1" width="6" customWidth="1"/>'
            . '<col min="2" max="2" width="22" customWidth="1"/>'
            . '<col min="3" max="3" width="26" customWidth="1"/>'
            . '<col min="4" max="4" width="18" customWidth="1"/>'
            . '<col min="5" max="5" width="22" customWidth="1"/>'
            . '<col min="6" max="6" width="20" customWidth="1"/>'
            . '<col min="7" max="7" width="38" customWidth="1"/>'
            . '</cols>'
            . '<sheetData>' . implode('', $xmlRows) . '</sheetData>'
            . '<mergeCells count="' . $mergeCount . '">'
            . '<mergeCell ref="A1:G1"/>'
            . '<mergeCell ref="A2:G2"/>'
            . $emptyMerge
            . $summaryMerges
            . '</mergeCells>'
            . '</worksheet>';
    }

    private static function stylesXml(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            . '<numFmts count="1">'
            . '<numFmt numFmtId="164" formatCode="&quot;Rp &quot;#,##0"/>'
            . '</numFmts>'
            . '<fonts count="6">'
            // 0: Normal
            . '<font><sz val="10"/><color rgb="FF1F2937"/><name val="Calibri"/></font>'
            // 1: Judul Utama (14pt Bold Merah PMI)
            . '<font><b/><sz val="14"/><color rgb="FFC41E3A"/><name val="Calibri"/></font>'
            // 2: Subjudul (10pt Italic Abu)
            . '<font><i/><sz val="10"/><color rgb="FF6B7280"/><name val="Calibri"/></font>'
            // 3: Header Tabel (10pt Bold Putih)
            . '<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
            // 4: Bold Hijau (Total Terverifikasi)
            . '<font><b/><sz val="10"/><color rgb="FF065F46"/><name val="Calibri"/></font>'
            // 5: Bold Gelap (Total Pending / Total Semua)
            . '<font><b/><sz val="10"/><color rgb="FF111827"/><name val="Calibri"/></font>'
            . '</fonts>'
            . '<fills count="7">'
            // 0: None
            . '<fill><patternFill patternType="none"/></fill>'
            // 1: Gray125 (required by OOXML spec)
            . '<fill><patternFill patternType="gray125"/></fill>'
            // 2: Merah PMI (#C41E3A)
            . '<fill><patternFill patternType="solid"><fgColor rgb="FFC41E3A"/></patternFill></fill>'
            // 3: Zebra lembut (#F9FAFB)
            . '<fill><patternFill patternType="solid"><fgColor rgb="FFF9FAFB"/></patternFill></fill>'
            // 4: Hijau lembut (#ECFDF5)
            . '<fill><patternFill patternType="solid"><fgColor rgb="FFECFDF5"/></patternFill></fill>'
            // 5: Kuning lembut (#FFFBEB)
            . '<fill><patternFill patternType="solid"><fgColor rgb="FFFFFBEB"/></patternFill></fill>'
            // 6: Merah lembut (#FEF2F2)
            . '<fill><patternFill patternType="solid"><fgColor rgb="FFFEF2F2"/></patternFill></fill>'
            . '</fills>'
            . '<borders count="2">'
            // 0: No border
            . '<border><left/><right/><top/><bottom/><diagonal/></border>'
            // 1: Thin gray border
            . '<border>'
            . '<left style="thin"><color rgb="FFD1D5DB"/></left>'
            . '<right style="thin"><color rgb="FFD1D5DB"/></right>'
            . '<top style="thin"><color rgb="FFD1D5DB"/></top>'
            . '<bottom style="thin"><color rgb="FFD1D5DB"/></bottom>'
            . '<diagonal/>'
            . '</border>'
            . '</borders>'
            . '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
            . '<cellXfs count="16">'
            // 0: Default
            . '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
            // 1: Title
            . '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>'
            // 2: Subtitle
            . '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>'
            // 3: Table Header
            . '<xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
            // 4: Data Center (White)
            . '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
            // 5: Data Left (White)
            . '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>'
            // 6: Data Currency Right (White)
            . '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
            // 7: Data Center (Zebra)
            . '<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
            // 8: Data Left (Zebra)
            . '<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>'
            // 9: Data Currency Right (Zebra)
            . '<xf numFmtId="164" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
            // 10: Summary Verified Label/Count
            . '<xf numFmtId="0" fontId="4" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
            // 11: Summary Verified Amount
            . '<xf numFmtId="164" fontId="4" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
            // 12: Summary Pending Label/Count
            . '<xf numFmtId="0" fontId="5" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
            // 13: Summary Pending Amount
            . '<xf numFmtId="164" fontId="5" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
            // 14: Summary Total All Label/Count
            . '<xf numFmtId="0" fontId="5" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
            // 15: Summary Total All Amount
            . '<xf numFmtId="164" fontId="5" fillId="6" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
            . '</cellXfs>'
            . '</styleSheet>';
    }

    private static function contentTypesXml(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            . '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            . '<Default Extension="xml" ContentType="application/xml"/>'
            . '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            . '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            . '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
            . '</Types>';
    }

    private static function rootRelsXml(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            . '</Relationships>';
    }

    private static function workbookXml(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            . '<sheets><sheet name="Rekap Donasi" sheetId="1" r:id="rId1"/></sheets>'
            . '</workbook>';
    }

    private static function workbookRelsXml(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            . '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
            . '</Relationships>';
    }
}
