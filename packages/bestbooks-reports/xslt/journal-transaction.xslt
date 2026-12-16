<?xml version="1.0" encoding="UTF-8"?>

<xsl:stylesheet version="1.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

<xsl:output method="html" indent="yes"/>

<!-- Group transactions by XML element name -->
<xsl:key name="journalGroup"
         match="journalTransaction/transactions/*"
         use="name()"/>

<xsl:template match="/">
<html>
<head>
    <title>Journal Transactions</title>

    <style>
        body {
            font-family: Arial, Helvetica, sans-serif;
        }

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

        .group-title {
            background:#d9e6f2;
            font-weight:bold;
            text-align:left;
            padding:8px;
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
            <xsl:value-of select="/journalTransaction/txdate"/>
        </td>
    </tr>


<!-- Process transactions in their existing XML order -->
<xsl:for-each select="/journalTransaction/transactions/*">

    <!-- Display heading when group changes -->
    <xsl:if test="position() = 1 or name() != name(preceding-sibling::*[1])">

        <tr>
            <td colspan="7" class="group-title">
                <xsl:value-of select="name()"/>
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

    </xsl:if>

    <!-- Transaction -->
    <tr>
        <td>
            <xsl:value-of select="transaction_id"/>
        </td>

        <td>
            <xsl:value-of select="date"/>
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
            <xsl:value-of select="reference"/>
        </td>
    </tr>

</xsl:for-each>

    <!-- Transaction Count -->
    <tr class="section">
        <td colspan="6" class="right">
            Total Transactions:
        </td>
        <td>
            <xsl:value-of select="/journalTransaction/total"/>
        </td>
    </tr>

</table>

<br/>

<fieldset>
    <legend>Management|Accountant|Auditor Note(s)</legend>

    <p>
        <xsl:value-of select="/journalTransaction/notes"/>
    </p>
</fieldset>
<fieldset>
    <legend>About This Report</legend>
    <p>BestBooks maintains a consolidated General Journal containing all ledger postings. Specialized journals provide additional transaction classifications and cross-references to existing ledger entries. Entries appearing in multiple journal sections represent the same underlying posting and are not duplicated in the General Ledger.</p>
</fieldset>

</body>
</html>
</xsl:template>

</xsl:stylesheet>