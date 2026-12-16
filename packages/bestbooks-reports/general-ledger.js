"use strict"


const BaseReport = require('./report');

const {format, array2xml} = require('./formatReport');
const os = require('os');
const fs = require('fs');
const path = require('path');

class GeneralLedger extends BaseReport {
    constructor() {
        super();
    }

    saveReport(name, contents, type="xml",callback=null){
        const filePath = path.join(os.homedir(),`.bestbooks/${name}.${type}`);
        // the xslt-processor does not support the XSLT syntax xsl:for-each-group, 
        // so the XML generated is returned,
        // using a free tool like https://xslttest.appspot.com/, 
        // to copy the .bestbooks/general-ledger.xslt and .bestbooks/general-ledger.xml
        // to render a HTML
        // TODO: implement xsl:for-each-group. callback(format("generalLedger",formattedData));


        fs.writeFileSync(filePath, contents);
        callback(filePath)
    }

        async saveReportSync(name, html, type) {
        return new Promise((resolve,reject) => {
            try {
                this.saveReport(name, html, type, function(filePath){
                    resolve(filePath);
                })    
            } catch(error) {
                reject(error);
            }
        })
    }

    async formatHtml(formattedData) {
        return format('generalLedger',formattedData);
    }

    async formatXml(contents) {
        return array2xml('generalLedger',contents);
    }

    async formatArray(data, notes) {
        const entries = data.map(tx => ({
            date: tx.txdate,
            account_number: tx.account_code,
            account_name: tx.account_name,
            description: tx.note,
            debit: Number(tx.debit).toFixed(2),
            credit: Number(tx.credit).toFixed(2),
            balance: Number(tx.balance).toFixed(2)
        }));

        return {
            txdate: new Date().toDateString(),
            ledger: {
                entry: entries
            },
            total: entries.length,
            notes
        };
    }

    retrieveReportData(startDate,endDate,callback) {
        callback(this.retrieveReportDataSync(startDate,endDate));
    }

    /**
     * TODO: incorporate into bestbooks-core/lib/reports.js
     */
    async generalLedger(startTxDate="", endTxDate="", callback) {
        try {

            let sql = `SELECT * FROM ledger`;

            const conditions = [];

            if (startTxDate.length > 0 && endTxDate.length === 0) {
                conditions.push(`txdate >= '${startTxDate}'`);
            }
            else if (startTxDate.length > 0 && endTxDate.length > 0) {
                conditions.push(
                    `txdate >= '${startTxDate}' AND txdate <= '${endTxDate}'`
                );
            }

            if (conditions.length > 0) {
                sql += ` WHERE ` + conditions.join(' AND ');
            }

            sql += ` ORDER BY account_name, txdate ASC`;

            const results = await this.model.querySync(sql);

            callback(results, null);

        } catch(err) {
            callback([], err);
        }
    }

    /**
     * TODO: incorporate into bestbooks-core/lib/reports.js
     */
    async generalLedgerSync(startTxDate="", endTxDate="") {

        return new Promise((resolve, reject) => {

            this.generalLedger(
                startTxDate,
                endTxDate,
                (results, err) => {

                    if (err) {
                        reject(err);
                    } else {
                        resolve(results);
                    }

                }
            );

        });

    }
    async retrieveReportDataSync(startDate, endDate) {
        return await this.generalLedgerSync(startDate, endDate);
    }
}

module.exports = GeneralLedger;