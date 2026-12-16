<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

<xsl:output method="html" indent="yes"/>

<xsl:template match="/">
<html>
<head>
    <title>General Ledger</title>
    <style>
        body { font-family: Arial, Helvetica, sans-serif; }
        table {
            width:100%;
            border-collapse:collapse;
        }
        th, td {
            border:1px solid #cccccc;
            padding:4px;
        }
        th {
            background:#f2f2f2;
        }
        .title {
            text-align:center;
            font-size:24px;
            font-weight:bold;
        }
        .right {
            text-align:right;
        }
    </style>
</head>
<body>

<table>
    <tr>
        <td colspan="7" class="title">
            General Ledger
        </td>
    </tr>

    <tr>
        <td colspan="7" class="right">
            Report Date:
            <xsl:value-of select="//txdate"/>
        </td>
    </tr>

    <tr>
        <th>Date</th>
        <th>Account Number</th>
        <th>Account Name</th>
        <th>Description</th>
        <th>Debit</th>
        <th>Credit</th>
        <th>Balance</th>
    </tr>

    <xsl:for-each select="//ledger/entry">
        <tr>
            <td><xsl:value-of select="date"/></td>
            <td><xsl:value-of select="account_number"/></td>
            <td><xsl:value-of select="account_name"/></td>
            <td><xsl:value-of select="description"/></td>
            <td class="right"><xsl:value-of select="debit"/></td>
            <td class="right"><xsl:value-of select="credit"/></td>
            <td class="right"><xsl:value-of select="balance"/></td>
        </tr>
    </xsl:for-each>

</table>
<fieldset>
    <legend>Management|Accountant|Auditor Note(s)</legend>
    <p><xsl:value-of select="//notes" /></p>
</fieldset>

</body>
</html>
</xsl:template>

</xsl:stylesheet>
