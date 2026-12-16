<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

<xsl:output method="html" indent="yes"/>

<xsl:template match="/">
<html>
<head>
    <title>Journal Transactions</title>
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

        .section {
            background:#e8e8e8;
            font-weight:bold;
        }
    </style>
</head>
<body>

<table>

    <tr>
        <td colspan="7" class="title">
            Journal Transactions
        </td>
    </tr>

    <tr>
        <td colspan="7" class="right">
            Report Date:
            <xsl:value-of select="//txdate"/>
        </td>
    </tr>

    <tr>
        <th>Transaction ID</th>
        <th>Date</th>
        <th>Account</th>
        <th>Description</th>
        <th>Debit</th>
        <th>Credit</th>
        <th>Reference</th>
    </tr>

    <xsl:for-each select="//journal/transaction">

        <tr class="section">
            <td colspan="7">
                Journal Entry:
                <xsl:value-of select="transaction_id"/>
            </td>
        </tr>

        <xsl:for-each select="lines/line">
            <tr>
                <td>
                    <xsl:value-of select="../../transaction_id"/>
                </td>
                <td>
                    <xsl:value-of select="../../date"/>
                </td>
                <td>
                    <xsl:value-of select="account_name"/>
                </td>
                <td>
                    <xsl:value-of select="description"/>
                </td>
                <td class="right">
                    <xsl:value-of select="debit"/>
                </td>
                <td class="right">
                    <xsl:value-of select="credit"/>
                </td>
                <td>
                    <xsl:value-of select="../../reference"/>
                </td>
            </tr>
        </xsl:for-each>

    </xsl:for-each>

</table>

</body>
</html>
</xsl:template>

</xsl:stylesheet>
