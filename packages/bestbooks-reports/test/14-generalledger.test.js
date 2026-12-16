const assert = require('assert');
const { 
    init,
    GeneralLedger, 
} = require("../index");
const {
    Cash,
    Revenue,
    Expense,
} = require('@pingleware/bestbooks-core');
const fs = require('fs');
const path = require('path');
const os = require('os');
const glob = require('glob');

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

describe('General Ledger Report',function(){

    let report;
    let cash;
    let revenue;
    let expense;

    let data;
    let formattedData;
    let xml;
    let html;

    let date;
    let dateString;

    before(function() {

        date = new Date().toISOString().split('T')[0];
        dateString = new Date().toDateString();

        report = new GeneralLedger();

        cash = new Cash('Cash');
        revenue = new Revenue('Sales');
        expense = new Expense('COGS');

        init();
    });

    beforeEach(async function() {
        await delay(1000); // Delay of 1 second before each test
    });

    after(async() => {
        await cash.model.insertSync(`DELETE FROM accounts;`);
        await cash.model.insertSync(`DELETE FROM ledger;`);
        await cash.model.insertSync(`DELETE FROM journal;`);
        await cash.model.insertSync(`UPDATE sqlite_sequence SET seq=0 WHERE name='accounts';`);
        await cash.model.insertSync(`UPDATE sqlite_sequence SET seq=0 WHERE name='ledger';`);
        await cash.model.insertSync(`UPDATE sqlite_sequence SET seq=0 WHERE name='journal';`);

        const basePath = path.join(os.homedir(), `.bestbooks`);
        const pattern = `${basePath}/generalLedger.*`;
        
        // Find files matching the pattern
        const files = glob.sync(pattern);

        // Remove each file
        files.forEach(file => {
            if (fs.existsSync(file)) {
                fs.rmSync(file, { force: true });
            }
        });
    });

    it('should add opening cash entry', async () => {

        const [ledger_id] =
            await cash.increase(date,"Opening Deposit",1000.00);

        assert.strictEqual(ledger_id,1);
    });

    it('should add revenue entry', async () => {

        const [ledger_id] =
            await revenue.addCredit(date,"Sales",500.00);

        assert.strictEqual(ledger_id,2);
    });

    it('should add expense entry', async () => {

        const [ledger_id] =
            await expense.addDebit(date,"Inventory Cost",300.00);

        assert.strictEqual(ledger_id,3);
    });

    it('should retrieve general ledger data', async () => {

        data = await report.retrieveReportDataSync();

        assert.strictEqual(data.length, 3);

        assert.deepStrictEqual(
            {
                account_code: data[0].account_code,
                account_name: data[0].account_name,
                debit: data[0].debit,
                credit: data[0].credit,
                balance: data[0].balance,
                transaction_type: data[0].transaction_type
            },
            {
                account_code: '400',
                account_name: 'COGS',
                debit: 300,
                credit: 0,
                balance: 300,
                transaction_type: 'Operating'
            }
        );

        assert.ok(data[0].ref > 0);

        assert.deepStrictEqual(
            {
                account_code: data[1].account_code,
                account_name: data[1].account_name,
                debit: data[1].debit,
                credit: data[1].credit,
                balance: data[1].balance,
                transaction_type: data[1].transaction_type
            },
            {
                account_code: '100',
                account_name: 'Cash',
                debit: 1000,
                credit: 0,
                balance: 1000,
                transaction_type: 'Operating'
            }
        );

        assert.ok(data[1].ref > 0);

        assert.deepStrictEqual(
            {
                account_code: data[2].account_code,
                account_name: data[2].account_name,
                debit: data[2].debit,
                credit: data[2].credit,
                balance: data[2].balance,
                transaction_type: data[2].transaction_type
            },
            {
                account_code: '500',
                account_name: 'Sales',
                debit: 0,
                credit: 500,
                balance: 500,
                transaction_type: 'Operating'
            }
        );

        assert.ok(data[2].ref > 0);
    });

    it('should format general ledger array', async () => {

        formattedData =
            await report.formatArray(
                data,
                'This report is intended for internal accounting and audit support purposes.'
            );

        assert.strictEqual(
            formattedData.total,
            3
        );

        assert.strictEqual(
            formattedData.ledger.entry.length,
            3
        );
    });

    it('should generate xml', async () => {

        xml = await report.formatXml(formattedData);

        assert.ok(
            xml.includes('<generalLedger>')
        );

        assert.ok(
            xml.includes('<account_name>Cash</account_name>')
        );

        assert.ok(
            xml.includes('<account_name>Sales</account_name>')
        );
    });

    it('should save xml file', async () => {

        const filePath =
            await report.saveReportSync(
                "generalLedger",
                xml,
                "xml"
            );

        assert.strictEqual(
            path.basename(filePath),
            "generalLedger.xml"
        );
    });

    it('should generate html', async () => {

        html = await report.formatHtml(xml);

        assert.ok(html);
    });

    it('should save html file', async () => {

        const filePath =
            await report.saveReportSync(
                "generalLedger",
                html,
                "html"
            );

        assert.strictEqual(
            path.basename(filePath),
            "generalLedger.html"
        );
    });
});