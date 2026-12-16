<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

<xsl:output method="html" indent="yes"/>

<xsl:template match="/">
<html>
<head>
    <title>Statement of Changes in Equity</title>
    <style>
        body {
            font-family: Arial, Helvetica, sans-serif;
            font-size: 12px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        th, td {
            padding: 4px;
            border: 1px solid #cccccc;
        }
        th {
            text-align: left;
            background-color: #f2f2f2;
        }
        .title {
            text-align: center;
            font-size: 24px;
            font-weight: bold;
            border: none;
        }
        .date {
            text-align: right;
            border: none;
        }
        .amount {
            text-align: right;
        }
        .total {
            font-weight: bold;
            background-color: #e8e8e8;
        }
        .notes {
            vertical-align: top;
        }
    </style>
</head>
<body>

<table>

    <tr>
        <td colspan="2" class="title">
            Statement of Changes in Equity
        </td>
    </tr>

    <tr>
        <td colspan="2" class="date">
            Reporting Date:
            <xsl:value-of select="//txdate"/>
        </td>
    </tr>

    <tr>
        <th>Beginning Equity</th>
        <td class="amount">
            <xsl:value-of select="//beginning_balance"/>
        </td>
    </tr>

    <tr>
        <th>Add: Net Income</th>
        <td class="amount">
            <xsl:value-of select="//net_income"/>
        </td>
    </tr>

    <tr>
        <th>Less: Dividends / Distributions</th>
        <td class="amount">
            <xsl:value-of select="//dividends"/>
        </td>
    </tr>

    <tr>
        <th>Add: Contributions / Capital Issued</th>
        <td class="amount">
            <xsl:value-of select="//owner_contributions"/>
        </td>
    </tr>

    <tr>
        <th>Other Adjustments</th>
        <td class="amount">
            <xsl:value-of select="//other_adjustments"/>
        </td>
    </tr>

    <tr class="total">
        <th>Ending Equity</th>
        <td class="amount">
            <xsl:value-of select="//ending_balance"/>
        </td>
    </tr>

    <tr>
        <th>Notes</th>
        <td class="notes">
            <xsl:value-of select="//notes"/>
        </td>
    </tr>

</table>

</body>
</html>
</xsl:template>

</xsl:stylesheet>
