const assert = require('assert');
const { 
    init,
    JournalTransaction, 
} = require("../index");
const {
    Asset,
    Equity,
    Cash,
    Revenue,
    Expense,
    SalesJournal,
    PurchasesJournal,
    CashReceiptsJournal,
} = require('@pingleware/bestbooks-core');
const fs = require('fs');
const path = require('path');
const os = require('os');
const glob = require('glob');

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

describe('Journal Transaction Report',function(){
    let report;
    let cash;
    let revenue;
    let expense;
    let salesJournal;
    let purchaseJournal;
    let cashReceiptsJournal;

    let phone;
    let capital;

    let data;
    let formattedData;
    let xml;
    let html;

    let date;
    let dateString;

    before(function() {

        date = new Date().toISOString().split('T')[0];
        dateString = new Date().toDateString();

        report = new JournalTransaction();

        cash = new Cash('Cash');
        revenue = new Revenue('Sales');
        expense = new Expense('COGS');

        salesJournal = new SalesJournal();
        purchaseJournal = new PurchasesJournal();
        cashReceiptsJournal = new CashReceiptsJournal();
        phone = new Asset("Computer & Communications Equipment");
        capital = new Equity("Founder Contributed Capital");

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
        const pattern = `${basePath}/journalTransaction.*`;
        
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

        const result = await cash.model.querySync("SELECT * FROM journal WHERE ref = ?",[ledger_id]);

        const record = {
            date: result[0].txdate, 
            ref: result[0].ref, 
            account: result[0].account, 
            debit: result[0].debit, 
            credit: result[0].credit, 
            company_id: 0, 
            office_id: 0
        };

        await cashReceiptsJournal.recordReceipt(record);

        assert.strictEqual(ledger_id,1);
    });

    it('founder makes equipment donation',async () => {
        const date = new Date().toISOString().split("T")[0];
        const amount = 40.00;

        // Record donated iPhone
        const [phone_ledger_id] = await phone.addDebit(
            date,
            "Founder contribution: Apple iPhone 6 Plus",
            amount
        );

        // Record founder's capital contribution
        const [capital_ledger_id] = await capital.addCredit(
            date,
            "Founder contribution: Apple iPhone 6 Plus",
            amount
        );

        assert.strictEqual(phone_ledger_id,2);
        assert.strictEqual(capital_ledger_id,3);

    })

    it('should add revenue entry', async () => {

        const [ledger_id] =
            await revenue.addCredit(date,"Sales",500.00);

        const result = await revenue.model.querySync("SELECT * FROM journal WHERE ref = ?",[ledger_id]);

        const record = {
            date: result[0].txdate, 
            ref: result[0].ref, 
            account: result[0].account, 
            debit: result[0].debit, 
            credit: result[0].credit, 
            company_id: 0, 
            office_id: 0
        };

        await salesJournal.recordSale(record)

        assert.strictEqual(ledger_id,4);
    });

    it('should add expense entry', async () => {

        const [ledger_id] =
            await expense.addDebit(date,"Inventory Cost",300.00);

        const result = await expense.model.querySync("SELECT * FROM journal WHERE ref = ?",[ledger_id]);

        const record = {
            date: result[0].txdate, 
            ref: result[0].ref, 
            account: result[0].account, 
            debit: result[0].debit, 
            credit: result[0].credit, 
            company_id: 0, 
            office_id: 0
        };

        await purchaseJournal.recordPurchase(record)

        assert.strictEqual(ledger_id,5);
    });

    it('should retrieve journal transaction data', async () => {

        data = await report.retrieveReportDataSync();
        assert.strictEqual(data.length, 8);
    });

    it('should format journal transaction array', async () => {

        formattedData =
            await report.formatArray(
                data,
                'This report is intended for internal accounting and audit support purposes.'
            );

        assert.strictEqual(
            formattedData.total,
            5
        );
    });

    it('should generate xml', async () => {

        xml = await report.formatXml(formattedData);

        assert.ok(
            xml.includes('<journalTransaction>')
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
                "journalTransaction",
                xml,
                "xml"
            );

        assert.strictEqual(
            path.basename(filePath),
            "journalTransaction.xml"
        );
    });

    it('should generate html', async () => {

        html = await report.formatHtml(xml);

        assert.ok(html);
    });

    it('should save html file', async () => {

        const filePath =
            await report.saveReportSync(
                "journalTransaction",
                html,
                "html"
            );

        assert.strictEqual(
            path.basename(filePath),
            "journalTransaction.html"
        );
    });
});