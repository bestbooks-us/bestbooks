"use strict"

const BaseReport = require('./report');

const {format, array2xml} = require('./formatReport');
const os = require('os');
const fs = require('fs');
const path = require('path');

const {
    Journal
} = require('@pingleware/bestbooks-core');

class JournalTransaction extends BaseReport {
    constructor(name="General") {
        super();
        this.name = name;
    }

    saveReport(name, contents, type="xml",callback=null){
        const filePath = path.join(os.homedir(),`.bestbooks/${name}.${type}`);
        // the xslt-processor does not support the XSLT syntax xsl:for-each-group, 
        // so the XML generated is returned,
        // using a free tool like https://xslttest.appspot.com/, 
        // to copy the .bestbooks/journal-transaction.xslt and .bestbooks/journal-transaction.xml
        // to render a HTML
        // TODO: implement xsl:for-each-group. callback(format("journalTransaction",formattedData));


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
        return format('journalTransaction',formattedData);
    }

    async formatXml(contents) {
        return array2xml('journalTransaction',contents);
    }

    async formatArray(data,notes) {
        const entries = data.reduce((groups, tx) => {
            const name = tx.name;

            if (!groups[name]) {
                groups[name] = [];
            }

            groups[name].push({
                date: tx.txdate,
                transaction_id: tx.id,
                account_name: tx.account,
                description: tx.note ?? tx.name,
                debit: Number(tx.debit).toFixed(2),
                credit: Number(tx.credit).toFixed(2),
                reference: Number(tx.ref).toFixed(0)
            });

            return groups;
        }, {});

        return {
            txdate: new Date().toDateString(),
            transactions: entries,
            total: entries.General.length ?? 0,
            notes
        };
    }

    retrieveReportData(startDate,endDate,callback) {
        callback(this.retrieveReportDataSync(startDate,endDate));
    }

    /**
     * TODO: incorporate into bestbooks-core/lib/reports.js
     */
    async journalTransaction(startDate="", endDate="", callback) {
        try {

            let sql = `SELECT j.*, l.note FROM ledger l JOIN journal j ON l.account_name = j.account `;

            const conditions = [];

            if (startDate.length > 0 && endDate.length === 0) {
                conditions.push(`j.txdate >= '${startDate}'`);
            }
            else if (startDate.length > 0 && endDate.length > 0) {
                conditions.push(
                    `j.txdate >= '${startDate}' AND j.txdate <= '${endDate}'`
                );
            }

            if (conditions.length > 0) {
                sql += ` WHERE ` + conditions.join(' AND ');
            }

            sql += ` ORDER BY l.account_name, j.txdate ASC`;

            const results = await this.model.querySync(sql);

            callback(results, null);

        } catch(err) {
            callback([], err);
        }

        /*
        const journal = new Journal(this.name);

        let where = "";

        if (startDate && !endDate) {
            where = `AND txdate >= '${startDate}'`;
        }
        else if (startDate && endDate) {
            where = `AND txdate >= '${startDate}' AND txdate <= '${endDate}'`;
        }

        return await journal.transaction("", where);
        */
    }

    /**
     * TODO: incorporate into bestbooks-core/lib/reports.js
     */
    async journalTransactionSync(startDate="", endDate="") {
        return new Promise((resolve, reject) => {

            this.journalTransaction(
                startDate,
                endDate,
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
        return await this.journalTransactionSync(startDate, endDate);
    }
}

module.exports = JournalTransaction;