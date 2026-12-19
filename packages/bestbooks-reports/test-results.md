# TOC
   - [Create formatted Income Statement Report](#create-formatted-income-statement-report)
   - [Create formatted Breakeven Analysis Report](#create-formatted-breakeven-analysis-report)
   - [Create formatted Budget vs Actual Report](#create-formatted-budget-vs-actual-report)
   - [Statement of Change in Equity Report](#statement-of-change-in-equity-report)
   - [note to financial statement](#note-to-financial-statement)
   - [General Ledger Report](#general-ledger-report)
   - [Journal Transaction Report](#journal-transaction-report)
   - [Create formatted Balance Sheet Report](#create-formatted-balance-sheet-report)
   - [Create formatted Trial Balance Report](#create-formatted-trial-balance-report)
   - [Create formatted Retained Earnings Report](#create-formatted-retained-earnings-report)
   - [Create a Purchase Order](#create-a-purchase-order)
   - [Create a Customer Estimate](#create-a-customer-estimate)
   - [Statement of Cash Flows Report](#statement-of-cash-flows-report)
   - [Create formatted Account Payables Aging Report](#create-formatted-account-payables-aging-report)
   - [Create formatted Account Receivables Aging Report](#create-formatted-account-receivables-aging-report)
<a name=""></a>
 
<a name="create-formatted-income-statement-report"></a>
# Create formatted Income Statement Report
should create an instance of IncomeStatement.

```js
async function(){
        assert.ok(report instanceof IncomeStatement);
    }
```

should add first debit sales entry.

```js
async function(){
        const [ledger_id,journal_id] = await sales.addDebit(date,"Sales",500,0,0,3);
        assert.strictEqual(ledger_id,1);
        assert.strictEqual(journal_id,1);
    }
```

should add second debit sales entry.

```js
async function(){
        const [ledger_id,journal_id] = await sales.addDebit("2024-02-01","Sales",300,0,0,3);
        assert.strictEqual(ledger_id,2);
        assert.strictEqual(journal_id,2);
    }
```

should add first credit expense entry.

```js
async function(){
        // TODO: implement company_id,office_id, and location in Expense::addCredit
        const [ledger_id,journal_id] = await expense.addCredit("2024-01-15","Expenses",200,0,0,3);
        // WORAROUND: until the above TODO is implemented
        await report.model.updateSync(`UPDATE ledger SET location=3 WHERE id=${ledger_id};`);
        assert.strictEqual(ledger_id,3);
        assert.strictEqual(journal_id,3);
    }
```

should add second credit expense entry.

```js
async function(){
        // TODO: implement company_id,office_id, and location in Expense::addCredit
        const [ledger_id,journal_id] = await expense.addCredit("2024-02-10","Expenses",150,0,0,3);
        // WORAROUND: until the above TODO is implemented
        await report.model.updateSync(`UPDATE ledger SET location=3 WHERE id=${ledger_id};`);
        assert.strictEqual(ledger_id,4);
        assert.strictEqual(journal_id,4);
    }
```

should get income statement data.

```js
async() => {
        data = await report.retrieveReportDataSync();
        const expected = [
            {
              account_code: 400,
              account_name: 'COGS',
              type: 'Expense',
              total_revenue: 0,
              total_expense: 200,
              txdate: '2024-01-15'
            },
            {
              account_code: 400,
              account_name: 'COGS',
              type: 'Expense',
              total_revenue: 0,
              total_expense: 150,
              txdate: '2024-02-10'
            },
            {
              account_code: 500,
              account_name: 'Sales',
              type: 'Revenue',
              total_revenue: 300,
              total_expense: 0,
              txdate: '2024-02-01'
            },
            {
              account_code: 500,
              account_name: 'Sales',
              type: 'Revenue',
              total_revenue: 500,
              total_expense: 0,
              txdate: date
            }
        ];
        assert.deepStrictEqual(data,expected);
    }
```

should format data into array.

```js
async() => {
        const notes = `In our opinion, the income statement presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 225, Income Statement.`;
        formattedData = await report.formatArray(data,notes);
        const expected = {
            "date": dateString,
            "lineItems":{
                "lineitem":[
                    {"account_code":400,"account_name":"COGS","type":"Expense","total_revenue":0,"total_expense":200,"txdate":date,"code":400,"name":"COGS","balance":200},
                    {"account_code":400,"account_name":"COGS","type":"Expense","total_revenue":0,"total_expense":150,"txdate":date,"code":400,"name":"COGS","balance":150},
                    {"account_code":500,"account_name":"Sales","type":"Income","total_revenue":500,"total_expense":0,"txdate":date,"code":500,"name":"Sales","balance":500},
                    {"account_code":500,"account_name":"Sales","type":"Income","total_revenue":300,"total_expense":0,"txdate":date,"code":500,"name":"Sales","balance":300}
                ]},
            "geographies":[],
            "totalIncome":"800.00",
            "totalExpense":"350.00",
            "netIncome":"450.00",
            "notes":"In our opinion, the income statement presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 225, Income Statement."
        };
        //assert.strictEqual(JSON.stringify(formattedData).trim(),expected.trim())
        //console.log(formattedData)
    }
```

should format array into xml.

```js
async () => {
        xml = await report.formatXml("incomeStatement",formattedData);
        const expected = `<?xml version='1.0'?>
<incomeStatement>
    <date>${dateString}</date>
    <lineItems>
        <lineitem>
            <account_code>400</account_code>
            <account_name>COGS</account_name>
            <type>Expense</type>
            <total_revenue>0</total_revenue>
            <total_expense>200</total_expense>
            <txdate>2024-01-15</txdate>
            <code>400</code>
            <name>COGS</name>
            <balance>200</balance>
        </lineitem>
        <lineitem>
            <account_code>400</account_code>
            <account_name>COGS</account_name>
            <type>Expense</type>
            <total_revenue>0</total_revenue>
            <total_expense>150</total_expense>
            <txdate>2024-02-10</txdate>
            <code>400</code>
            <name>COGS</name>
            <balance>150</balance>
        </lineitem>
        <lineitem>
            <account_code>500</account_code>
            <account_name>Sales</account_name>
            <type>Income</type>
            <total_revenue>300</total_revenue>
            <total_expense>0</total_expense>
            <txdate>2024-02-01</txdate>
            <code>500</code>
            <name>Sales</name>
            <balance>300</balance>
        </lineitem>
        <lineitem>
            <account_code>500</account_code>
            <account_name>Sales</account_name>
            <type>Income</type>
            <total_revenue>500</total_revenue>
            <total_expense>0</total_expense>
            <txdate>${date}</txdate>
            <code>500</code>
            <name>Sales</name>
            <balance>500</balance>
        </lineitem>
    </lineItems>
    <totalIncome>800.00</totalIncome>
    <totalExpense>350.00</totalExpense>
    <netIncome>450.00</netIncome>
    <notes>In our opinion, the income statement presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 225, Income Statement.</notes>
</incomeStatement>`;
        assert.strictEqual(xml.trim(),expected.trim());
    }
```

should save the xml to a file.

```js
async() => {
        const filePath = await report.saveReportSync("incomeStatement",xml,"xml");
        assert.strictEqual(path.basename(filePath),"incomeStatement.xml");
    }
```

should format the inome statement report.

```js
async() => {
        html = await report.formatHtml("incomeStatement",xml);
    }
```

should save the html to a file.

```js
async function(){
        const filePath = await report.saveReportSync("incomeStatement",html,"html");
        assert.strictEqual(path.basename(filePath),"incomeStatement.html");
    }
```

should get income statement data by geography.

```js
async() => {
        geodata = await report.retrieveReportDataSync("","",true);
        const expected = [
            {
              location: 'FL',
              region: 'USA',
              account_code: 400,
              account_name: 'COGS',
              type: 'Expense',
              total_revenue: 0,
              total_expense: 200,
              txdate: '2024-01-15'
            },
            {
              location: 'FL',
              region: 'USA',
              account_code: 400,
              account_name: 'COGS',
              type: 'Expense',
              total_revenue: 0,
              total_expense: 150,
              txdate: '2024-02-10'
            },
            {
              location: 'FL',
              region: 'USA',
              account_code: 500,
              account_name: 'Sales',
              type: 'Revenue',
              total_revenue: 300,
              total_expense: 0,
              txdate: '2024-02-01'
            },
            {
              location: 'FL',
              region: 'USA',
              account_code: 500,
              account_name: 'Sales',
              type: 'Revenue',
              total_revenue: 500,
              total_expense: 0,
              txdate: date
            }
        ];
        assert.deepStrictEqual(geodata,expected);
    }
```

should format geodata data into array.

```js
async() => {
        const notes = `In our opinion, the income statement presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 225, Income Statement. SALES ARE GENERATED 100% FROM THE LOCATION OF FL IN THE REGION OF THE USA.`;
        formattedData = await report.formatArray(geodata,notes);
        const geographies = formattedData.geographies;
        assert.strictEqual(geographies["USA"]["FL"],100);
    }
```

should format geodata array into xml.

```js
async() => {
        xml = await report.formatXml("incomeStatementGeographic",formattedData);
    }
```

should save the geodata xml to a file.

```js
async() => {
        const filePath = await report.saveReportSync("incomeStatementGeography",xml,"xml");
        assert.strictEqual(path.basename(filePath),"incomeStatementGeography.xml");
    }
```

should format the geographic income statement report.

```js
async() => {
        html = await report.formatHtml("incomeStatementGeographic",xml);
    }
```

should save the geographic income statement html report to a file.

```js
async function(){
        const filePath = await report.saveReportSync("incomeStatementGeography",html,"html");
        assert.strictEqual(path.basename(filePath),"incomeStatementGeography.html");
    }
```

<a name="create-formatted-breakeven-analysis-report"></a>
# Create formatted Breakeven Analysis Report
should create an instance of BreakevenAnalysis.

```js
async function(){
        assert.ok(report instanceof BreakevenAnalysis);
    }
```

should add a rent entry.

```js
async() => {
        const [ledger_id,journal_id] = await rent.addDebit(date,"Rent",1000);
        assert.equal(ledger_id,1);
        assert.equal(journal_id,1);
    }
```

should add a supplies entry.

```js
async() => {
        const [ledger_id,journal_id] = await supplies.addDebit(date,"Supplies",500);
        assert.equal(ledger_id,2);
        assert.equal(journal_id,2);
    }
```

should add a sales entry.

```js
async() => {
        const [ledger_id,journal_id] = await sales.addCredit(date,"Sales",2000);
        assert.equal(ledger_id,3);
        assert.equal(journal_id,3);
    }
```

should return correct break-even analysis report.

```js
async function() {
        data = await report.retrieveReportDataSync();
        const expected = [
            {
              total_fixed_costs: 1000,
              total_variable_costs: 500,
              total_revenue: 2000,
              net_profit_loss: 500,
              txdate: date
            }
        ];
        assert.deepStrictEqual(data,expected);
    }
```

should format data into array.

```js
async() => {
        const notes = `In our opinion, the break-even anaysis presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic Cost-Benefit.`;
        const expected = {
            lineItems: [
              {
                total_fixed_costs: 1000,
                total_variable_costs: 500,
                total_revenue: 2000,
                net_profit_loss: 500,
                txdate: date
              }
            ],
            notes: 'In our opinion, the break-even anaysis presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic Cost-Benefit.'
        };
        formattedData = await report.formatArray(data,notes);
        assert.deepStrictEqual(formattedData,expected)
    }
```

should format array into xml.

```js
async () => {
        xml = await report.formatXml(formattedData);
        const expected = `<?xml version='1.0'?>
<breakevenAnalysis>
    <lineItems>
        <total_fixed_costs>1000</total_fixed_costs>
        <total_variable_costs>500</total_variable_costs>
        <total_revenue>2000</total_revenue>
        <net_profit_loss>500</net_profit_loss>
        <txdate>${date}</txdate>
    </lineItems>
    <notes>In our opinion, the break-even anaysis presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic Cost-Benefit.</notes>
</breakevenAnalysis>`;
        assert.deepStrictEqual(xml,expected);
    }
```

should save the xml to a file.

```js
async() => {
        const filePath = await report.saveReportSync("breakevenAnalysis",xml,"xml");
        assert.strictEqual(path.basename(filePath),"breakevenAnalysis.xml");
    }
```

should format the balance sheet report.

```js
async() => {
        html = await report.formatHtml(xml);
    }
```

should save the html to a file.

```js
async function(){
        const filePath = await report.saveReportSync("breakevenAnalysis",html,"html");
        assert.strictEqual(path.basename(filePath),"breakevenAnalysis.html");
    }
```

<a name="create-formatted-budget-vs-actual-report"></a>
# Create formatted Budget vs Actual Report
should create an instance of BudgetVsActual.

```js
async function(){
        assert.ok(report instanceof BudgetVsActual);
    }
```

should return correct budget-vs-actual report.

```js
async function() {
        data = await report.retrieveReportDataSync();
        date = data[0].txdate;
        const expected = [
            {
              account_code: 100,
              account_name: 'Account A',
              account_type: 'Asset',
              actual_year_1: null,
              budget_year_1: 1740,
              variance_year_1: null,
              actual_year_2: 3300,
              budget_year_2: 3180,
              variance_year_2: 120,
              txdate: date
            }
        ];
        assert.strictEqual(data.account_name,expected.account_name);
        assert.strictEqual(data.account_type,expected.account_type);
        assert.strictEqual(data.txdate,expected.txdate);
    }
```

should format data into array.

```js
async() => {
        const notes = `In our opinion, the break-even anaysis presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 842 Adoption.`;
        const expected = {
            lineItems: [
              {
                account_code: 100,
                account_name: 'Account A',
                account_type: 'Asset',
                actual_year_1: null,
                budget_year_1: 1740,
                variance_year_1: null,
                actual_year_2: 3300,
                budget_year_2: 3180,
                variance_year_2: 120,
                txdate: date
              }
            ],
            notes: 'In our opinion, the break-even anaysis presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 842 Adoption.'
        };
        formattedData = await report.formatArray(data,notes);
        assert.strictEqual(formattedData.notes,expected.notes)
    }
```

should format array into xml.

```js
async () => {
        xml = await report.formatXml(formattedData);
    }
```

should save the xml to a file.

```js
async() => {
        const filePath = await report.saveReportSync("budgetVsActual",xml,"xml");
        assert.strictEqual(path.basename(filePath),"budgetVsActual.xml");
    }
```

should format the balance sheet report.

```js
async() => {
        html = await report.formatHtml(xml);
    }
```

should save the html to a file.

```js
async function(){
        const filePath = await report.saveReportSync("budgetVsActual",html,"html");
        assert.strictEqual(path.basename(filePath),"budgetVsActual.html");
    }
```

<a name="statement-of-change-in-equity-report"></a>
# Statement of Change in Equity Report
should create an instance of StatementChangeInEquity.

```js
async function(){
        assert.ok(report instanceof StatementChangeInEquity);
    }
```

should add opening balance to equity.

```js
async () => {
        equity.addCredit('2023-01-01','Opening Balance',1000.0,0,0,0,'Opening Balance');
    }
```

should add owner contribution to equity.

```js
async () => {
        equity.addCredit('2023-02-01','Owner Contribution',500.0,0,0,0,'Owner Contribution');
    }
```

should add dividends to equity.

```js
async () => {
        equity.addDebit('2023-03-01','Dividends',200.0,0,0,0,'Dividends');
    }
```

should add other adjustments to equity.

```js
async () => {
        equity.addCredit('2023-04-01','Other Adjustment',300.0,0,0,0,'Other Adjustment')
    }
```

should add credit entry to revenue.

```js
async () => {
        revenue.addCredit('2023-05-01','Revenue Account',2000.0);
    }
```

should add debit entry to expense.

```js
async () => {
        expense.addDebit('2023-06-01','Expense Account',1500.0);
    }
```

should return the statement of changes in equity.

```js
async function(){
        const expected = [
            {
              equity_component: 'Equity',
              type: 'Equity',
              beginning_balance: 1000,
              net_income: 500,
              owner_contributions: 500,
              dividends: 200,
              other_adjustments: 300,
              ending_balance: 2100,
              txdate: '2023-01-01'
            }
        ];
        data = await report.retrieveReportDataSync();
        assert.deepStrictEqual(data,expected)
    }
```

should format data into array.

```js
async() => {
        const notes = `In our opinion, the statement of change in equity report presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic.`;
        const expected = {
            equity_component: 'Equity',
            type: 'Equity',
            beginning_balance: 1000,
            net_income: 500,
            owner_contributions: 500,
            dividends: 200,
            other_adjustments: 300,
            ending_balance: 2100,
            txdate: '2023-01-01',
            notes: 'In our opinion, the statement of change in equity report presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic.'
        };
        formattedData = await report.formatArray(data[0],notes);
        assert.deepStrictEqual(formattedData,expected)
    }
```

should format array into xml.

```js
async () => {
        const expected = `<?xml version='1.0'?>
<statementChangeInEquity>
    <equity_component>Equity</equity_component>
    <type>Equity</type>
    <beginning_balance>1000</beginning_balance>
    <net_income>500</net_income>
    <owner_contributions>500</owner_contributions>
    <dividends>200</dividends>
    <other_adjustments>300</other_adjustments>
    <ending_balance>2100</ending_balance>
    <txdate>2023-01-01</txdate>
    <notes>In our opinion, the statement of change in equity report presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic.</notes>
</statementChangeInEquity>`;
        xml = await report.formatXml(formattedData);
        assert.deepStrictEqual(xml,expected);
    }
```

should save the xml to a file.

```js
async() => {
        const filePath = await report.saveReportSync("statementChangeInEquity",xml,"xml");
        assert.strictEqual(path.basename(filePath),"statementChangeInEquity.xml");
    }
```

should format the statement of change in equity report.

```js
async() => {
        html = await report.formatHtml(xml);
    }
```

should save the html to a file.

```js
async function(){
        const filePath = await report.saveReportSync("statementChangeInEquity",html,"html");
        assert.strictEqual(path.basename(filePath),"statementChangeInEquity.html");
    }
```

<a name="note-to-financial-statement"></a>
# note to financial statement
add a note to financial statement.

```js
var noteToFinancialStatement = new NoteToFinancialStatements();
noteToFinancialStatement.modifyReport(0,"balanceSheet","A new note",function(results){
    console.log(results)
});
```

<a name="general-ledger-report"></a>
# General Ledger Report
should add opening cash entry.

```js
async () => {
        const [ledger_id] =
            await cash.increase(date,"Opening Deposit",1000.00);
        assert.strictEqual(ledger_id,1);
    }
```

should add revenue entry.

```js
async () => {
        const [ledger_id] =
            await revenue.addCredit(date,"Sales",500.00);
        assert.strictEqual(ledger_id,2);
    }
```

should add expense entry.

```js
async () => {
        const [ledger_id] =
            await expense.addDebit(date,"Inventory Cost",300.00);
        assert.strictEqual(ledger_id,3);
    }
```

should retrieve general ledger data.

```js
async () => {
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
    }
```

should format general ledger array.

```js
async () => {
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
    }
```

should generate xml.

```js
async () => {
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
    }
```

should save xml file.

```js
async () => {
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
    }
```

should generate html.

```js
async () => {
        html = await report.formatHtml(xml);
        assert.ok(html);
    }
```

should save html file.

```js
async () => {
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
    }
```

<a name="journal-transaction-report"></a>
# Journal Transaction Report
should add opening cash entry.

```js
async () => {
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
    }
```

founder makes equipment donation.

```js
async () => {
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
    }
```

should add revenue entry.

```js
async () => {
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
    }
```

should add expense entry.

```js
async () => {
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
    }
```

should retrieve journal transaction data.

```js
async () => {
        data = await report.retrieveReportDataSync();
        assert.strictEqual(data.length, 8);
    }
```

should format journal transaction array.

```js
async () => {
        formattedData =
            await report.formatArray(
                data,
                'This report is intended for internal accounting and audit support purposes.'
            );
        assert.strictEqual(
            formattedData.total,
            5
        );
    }
```

should generate xml.

```js
async () => {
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
    }
```

should save xml file.

```js
async () => {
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
    }
```

should generate html.

```js
async () => {
        html = await report.formatHtml(xml);
        assert.ok(html);
    }
```

should save html file.

```js
async () => {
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
    }
```

<a name="create-formatted-balance-sheet-report"></a>
# Create formatted Balance Sheet Report
should create an instance of BalanceSheet.

```js
async function(){
        assert.ok(report instanceof BalanceSheet);
    }
```

should add debit cash entry.

```js
async function(){
        const [ledger_id,journal_id] = await cash.addDebit("2024-01-01","Deposit",1000,0,0,3);
        assert.strictEqual(ledger_id,1);
        assert.strictEqual(journal_id,1);
    }
```

should add first debit sales entry.

```js
async() => {
        const [ledger_id,journal_id] = await sales.addDebit("2024-01-01","Sales",500,0,0,3);
        assert.strictEqual(ledger_id,2);
        assert.strictEqual(journal_id,2);
    }
```

should add second debit sales entry.

```js
async() => {
        const [ledger_id,journal_id] = await sales.addDebit("2024-02-01","Sales",300,0,0,3);
        assert.strictEqual(ledger_id,3);
        assert.strictEqual(journal_id,3);
    }
```

should add first credit expense entry.

```js
async() => {
        const [ledger_id,journal_id] = await expense.addCredit("2024-01-15","Expenses",200,0,0,3);
        assert.strictEqual(ledger_id,4);
        assert.strictEqual(journal_id,4);
    }
```

should add second credit expense entry.

```js
async() => {
        const [ledger_id,journal_id] = await expense.addCredit("2024-02-10","Expenses",150,0,0,3);
        assert.strictEqual(ledger_id,5);
        assert.strictEqual(journal_id,5);
    }
```

should get balance sheet data.

```js
async() => {
        data = await report.retrieveReportDataSync();
        const expected = [
            {
              code: '100',
              name: 'Cash',
              type: 'Asset',
              debit: 1000,
              credit: 0,
              balance: 1000,
              txdate: '2024-01-01'
            }
        ];
        assert.deepStrictEqual(data,expected);
    }
```

should format data into array.

```js
async() => {
        const notes = `In our opinion, the balance sheet presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 210, Balance Sheet.`;
        formattedData = await report.formatArray(data,notes);
    }
```

should format array into xml.

```js
async () => {
        xml = await report.formatXml(formattedData);
        const expected = `<?xml version='1.0'?>
<balanceSheet>
    <date>${date}</date>
    <lineItems>
        <assets>
            <code>100</code>
            <name>Cash</name>
            <balance>1000.00</balance>
            <type>Asset</type>
        </assets>
    </lineItems>
    <totalAsset>1000.00</totalAsset>
    <totalLiability>0.00</totalLiability>
    <totalIncome>0.00</totalIncome>
    <totalExpense>0.00</totalExpense>
    <totalEquity>0.00</totalEquity>
    <totalLiabilitiesShareholdersEquity>0.00</totalLiabilitiesShareholdersEquity>
    <notes>In our opinion, the balance sheet presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 210, Balance Sheet.</notes>
</balanceSheet>`;
        assert.strictEqual(xml.trim(),expected.trim());
    }
```

should save the xml to a file.

```js
async() => {
        const filePath = await report.saveReportSync("balanceSheet",xml,"xml");
        assert.strictEqual(path.basename(filePath),"balanceSheet.xml");
    }
```

should format the balance sheet report.

```js
async() => {
        html = await report.formatHtml(xml);
    }
```

should save the html to a file.

```js
async function(){
        const filePath = await report.saveReportSync("balanceSheet",html,"html");
        assert.strictEqual(path.basename(filePath),"balanceSheet.html");
    }
```

<a name="create-formatted-trial-balance-report"></a>
# Create formatted Trial Balance Report
should create an instance of TrialBalance.

```js
async function(){
        assert.ok(report instanceof TrialBalance);
    }
```

should add a cash opening deposit entry.

```js
async () => {
        const [ledger_id,journal_id] = await cash.increase(date, "Opening Deposit", 1000.0);
        assert.equal(ledger_id,1);
        assert.equal(journal_id,1);
    }
```

should add a revenue credit entry.

```js
async () => {
        const [ledger_id,journal_id] = await revenue.addCredit(date, "Sales", 500.0);
        assert.equal(ledger_id,2);
        assert.equal(journal_id,2);
    }
```

should add an expense credit entry.

```js
async() => {
        const [ledger_id,journal_id] = await expense.addCredit(date, "COGS", 500.0);
        assert.equal(ledger_id,3);
        assert.equal(journal_id,3);
    }
```

should get trial balance data.

```js
async function() {    
        data = await report.retrieveReportDataSync();
        const expected = [
            {
                code: 100,
                name: 'Cash',
                type: 'Asset',
                base_type: 'Asset',
                total_debit: 1000,
                total_credit: 0,
                txdate: date
            },
            {
                code: 400,
                name: 'COGS',
                type: 'Expense',
                base_type: 'Expense',
                total_debit: 0,
                total_credit: 500,
                txdate: date
            },
            {
                code: 500,
                name: 'Sales',
                type: 'Revenue',
                base_type: 'Revenue',
                total_debit: 0,
                total_credit: 500,
                txdate: date
            }
        ];
        assert.deepStrictEqual(data,expected);
    }
```

should format data into array.

```js
async() => {
        const notes = `In our opinion, the trial balance presents fairly, in all material respects, the financial position as of the date specified.`;
        formattedData = await report.formatArray(data,notes);
        const expected = {
            date: dateString,
            lineItems: [
              { code: 100, name: 'Cash', debit: '1000.00', credit: '0.00' },
              { code: 400, name: 'COGS', debit: '0.00', credit: '500.00' },
              { code: 500, name: 'Sales', debit: '0.00', credit: '500.00' }
            ],
            total: { debit: '1000.00', credit: '1000.00' }
        };
        assert.deepStrictEqual(formattedData,expected);
    }
```

should format array into xml.

```js
async () => {
        xml = await report.formatXml(formattedData);
        const expected = `<?xml version='1.0'?>
<trialBalance>
    <date>${dateString}</date>
    <lineItems>
        <code>100</code>
        <name>Cash</name>
        <debit>1000.00</debit>
        <credit>0.00</credit>
    </lineItems>
    <lineItems>
        <code>400</code>
        <name>COGS</name>
        <debit>0.00</debit>
        <credit>500.00</credit>
    </lineItems>
    <lineItems>
        <code>500</code>
        <name>Sales</name>
        <debit>0.00</debit>
        <credit>500.00</credit>
    </lineItems>
    <total>
        <debit>1000.00</debit>
        <credit>1000.00</credit>
    </total>
</trialBalance>`;
        assert.strictEqual(xml.trim(),expected.trim());
    }
```

should save the xml to a file.

```js
async() => {
        const filePath = await report.saveReportSync("trialBalance",xml,"xml");
        assert.strictEqual(path.basename(filePath),"trialBalance.xml");
    }
```

should format the inome statement report.

```js
async() => {
        html = await report.formatHtml(xml);
    }
```

should save the html to a file.

```js
async function(){
        const filePath = await report.saveReportSync("trialBalance",html,"html");
        assert.strictEqual(path.basename(filePath),"trialBalance.html");
    }
```

<a name="create-formatted-retained-earnings-report"></a>
# Create formatted Retained Earnings Report
should create an instance of RetainedEarningsReport.

```js
async function(){
        assert.ok(report instanceof RetainedEarningsReport);
    }
```

should add opening balance entry to retained earnings.

```js
async() => {
        const [ledger_id,journal_id] = await retainedEarnings.addCredit(date,"Opening Balance",1000);
        assert.equal(ledger_id,1);
        assert.equal(journal_id,1);
    }
```

should add owner contributions entry to retained earnings.

```js
async() => {
        const [ledger_id,journal_id] = await retainedEarnings.addCredit(date,"Owner Contribution",200);
        assert.equal(ledger_id,2);
        assert.equal(journal_id,2);
    }
```

should add dividends entry to retained earnings.

```js
async() => {
        const [ledger_id,journal_id] = await retainedEarnings.addDebit(date,"Dividends",300);
        assert.equal(ledger_id,3);
        assert.equal(journal_id,3);
    }
```

should add other adjustment entry to retained earnings.

```js
async() => {
        const [ledger_id,journal_id] = await retainedEarnings.addCredit(date,"Other Adjustment",100);
        assert.equal(ledger_id,4);
        assert.equal(journal_id,4);
    }
```

should add revenue credit entry.

```js
async() => {
        const [ledger_id,journal_id] = await revenue.addCredit(date,"Revenue",500);
        assert.equal(ledger_id,5);
        assert.equal(journal_id,5);
    }
```

should add expense debit entry.

```js
async() => {
        const [ledger_id,journal_id] = await expense.addDebit(date,"Expense",100);
        assert.equal(ledger_id,6);
        assert.equal(journal_id,6);
    }
```

should add common stock entry for owner contributions.

```js
async() => {
        const [ledger_id,journal_id] = await commonStock.addDebit(date,"Owner Contribution",200);
        assert.equal(ledger_id,7);
        assert.equal(journal_id,7);
    }
```

should return the retained earnings.

```js
async function(){
        const expected = [
            {
              beginning_retained_earnings: 1000,
              net_income: 400,
              dividends_paid: 0,
              ending_retained_earnings: 1400
            }
        ];
        data = await report.retrieveReportDataSync(); 
        assert.deepStrictEqual(data,expected);
    }
```

should format data into array.

```js
async() => {
        const notes = `In our opinion, the retained earnings report presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 505 - Equity.`;
        const expected = {
            date: dateString,
            previous_retained_earnings: '1000.00',
            net_income: '400.00',
            dividends_paid: '0.00',
            retained_earnings: '1400.00',
            notes: 'In our opinion, the retained earnings report presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 505 - Equity.'
        };
        formattedData = await report.formatArray(data,notes);
        assert.deepStrictEqual(formattedData,expected);
    }
```

should format array into xml.

```js
async () => {
        const expected = `<?xml version='1.0'?>
<retainedEarnings>
    <date>${dateString}</date>
    <previous_retained_earnings>1000.00</previous_retained_earnings>
    <net_income>400.00</net_income>
    <dividends_paid>0.00</dividends_paid>
    <retained_earnings>1400.00</retained_earnings>
    <notes>In our opinion, the retained earnings report presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 505 - Equity.</notes>
</retainedEarnings>`;
        xml = await report.formatXml(formattedData);
        assert.deepStrictEqual(xml,expected);
    }
```

should save the xml to a file.

```js
async() => {
        const filePath = await report.saveReportSync("retainedEarnings",xml,"xml");
        assert.strictEqual(path.basename(filePath),"retainedEarnings.xml");
    }
```

should format the retained earnings report.

```js
async() => {
        html = await report.formatHtml(xml);
    }
```

should save the html to a file.

```js
async function(){
        const filePath = await report.saveReportSync("retainedEarnings",html,"html");
        assert.strictEqual(path.basename(filePath),"retainedEarnings.html");
    }
```

<a name="create-a-purchase-order"></a>
# Create a Purchase Order
should create an instance of PurchaseOrder.

```js
async function(){
        assert.ok(report instanceof PurchaseOrder);
    }
```

should create a new company.

```js
async function(){
        company_id = await company.add("PRESSPAGE ENTERTAINMENT INC","");
        
        const new_company = new User("company");
        new_company.add(
            {
                company_id: company_id,
                office_id: 1,
                name: "presspage",
                email: "presspage.entertainment@gmail.com",
                password: "password",
                firstname: "PATRICK",
                lastname: "INGLE",
                fullname: "PATRICK O. INGLE",
                phone: "212-879-0758",
                mobile: "352-555-1212",
            }
        )
        assert.strictEqual(company_id,1);
    }
```

should create a new vendor.

```js
async function(){
        const new_vendor = new User("vendor");
        
        vendor_id = await new_vendor.add({
            company_id: company_id,
            office_id: 1,
            name: "vendor",
            email: "admin@vendor.vendor",
            password: "password1",
            firstname: "John",
            lastname: "Doe",
            fullname: "John Doe",
            phone: "212-555-1212",
            mobile: "212-555-1212",
        });
        assert.strictEqual(vendor_id,2);
    }
```

should return the purchase order details.

```js
async function(){
        const expected = {
            number: 'PO-20230226-001',
            date: date,
            company: {
              name: 'PRESSPAGE ENTERTAINMENT INC',
              contact: 'PATRICK INGLE',
              email: 'presspage.entertainment@gmail.com',
              phone: '212-879-0758',
              website: 'https://pingleware.support',
              billing: {
                address1: 'PO Box 142814',
                address2: '',
                city: 'Gainesville',
                state: 'FL',
                zipcode: '32614-2814',
                phone: '212-879-0758',
                fax: '212-879-0758'
              },
              shipping: {
                contact: 'PATRICK INGLE',
                address1: '4055 SW 15 PL',
                address2: 'Apt G',
                city: 'Gainesville',
                state: 'FL',
                zipcode: '32607',
                phone: '212-879-0758',
                fax: '212-879-0758'
              }
            },
            vendor: {
              id: 1,
              name: 'John Doe',
              email: 'admin@vendor.vendor',
              contact: 'John Doe',
              address1: 'One Commerce Way',
              address2: 'Suite 100',
              city: 'New York',
              state: 'NY',
              zipcode: '10001',
              phone: '212-555-1212',
              fax: '212-555-1212'
            },
            shipping: { service: 'UPS', method: 'GROUND', deliverydate: '2023-05-09' },
            lineitems: [
              {
                quantity: 1,
                description: 'Widget One',
                unitprice: 10,
                amount: 10
              },
              {
                quantity: 3,
                description: 'Widget Two',
                unitprice: 5,
                amount: 15
              }
            ],
            comments: 'Leave at door',
            prices: { tax: 0.07, shipping: 25, other: 5 },
            payment: { amount: 0, method: 'NOT PAID', confirmation: 'None' }
        };
        metadata = {
            number: "PO-20230226-001",
            lineitems: [
                {
                    quantity: 1,
                    description: "Widget One",
                    unitprice: 10.00,
                    amount: 10.00
                },
                {
                    quantity: 3,
                    description: "Widget Two",
                    unitprice: 5.00,
                    amount: 15.00
                }
            ],
            company: {
                website: "https://pingleware.support", 
                billing: { 
                    address1: "PO Box 142814", 
                    address2: "", 
                    city: "Gainesville", 
                    state: "FL", 
                    zipcode: "32614-2814", 
                    phone: "212-879-0758", 
                    fax: "212-879-0758"
                }, 
                shipping: {
                    contact: "PATRICK INGLE", 
                    address1: "4055 SW 15 PL",
                    address2: "Apt G",
                    city: "Gainesville",
                    state: "FL",
                    zipcode: "32607",
                    phone: "212-879-0758",
                    fax: "212-879-0758"
                }
            },
            vendor: {
                address1: "One Commerce Way",
                address2: "Suite 100",
                city: "New York",
                state: "NY",
                zipcode: "10001",
                phone: "212-555-1212",
                fax: "212-555-1212"
            },
            comments: "Leave at door",
            shipping: {
                service: "UPS", 
                method: "GROUND", 
            },
            prices: {
                tax: 0.07,
                shipping: 25.00,
                other: 5.00
            },
            payment: {
                amount: 0.00,
                method: 'NOT PAID',
                confirmation: 'None'
            }
        };
        data = await report.retrieveReportDataSync(
            date,
            "2023-05-09",
            company_id,
            vendor_id,
            metadata
        );
        assert.deepStrictEqual(data,expected);
    }
```

should format data into array.

```js
async() => {
        const notes = ``;
        formattedData = await report.formatArray(data,notes);
        assert.strictEqual(formattedData.date,date)
    }
```

should format array into xml.

```js
async () => {
        const expected = `<?xml version='1.0'?>
<purchaseOrder>
    <number>PO-20230226-001</number>
    <date>${date}</date>
    <company>
        <name>PRESSPAGE ENTERTAINMENT INC</name>
        <contact>PATRICK INGLE</contact>
        <email>presspage.entertainment@gmail.com</email>
        <phone>212-879-0758</phone>
        <website>https://support.pingleware.work</website>
        <billing>
            <address1>PO Box 142814</address1>
            <address2/>
            <city>Gainesville</city>
            <state>FL</state>
            <zipcode>32614-2814</zipcode>
            <phone>212-879-0758</phone>
            <fax>212-879-0758</fax>
        </billing>
        <shipping>
            <contact>PATRICK INGLE</contact>
            <address1>4055 SW 15 PL</address1>
            <address2>Apt G</address2>
            <city>Gainesville</city>
            <state>FL</state>
            <zipcode>32607</zipcode>
            <phone>212-879-0758</phone>
            <fax>212-879-0758</fax>
        </shipping>
    </company>
    <vendor>
        <id>1</id>
        <name>A Vendor</name>
        <email>admin@vendor.vendor</email>
        <contact>John A. Doe</contact>
        <address1>One Commerce Way</address1>
        <address2>Suite 100</address2>
        <city>New York</city>
        <state>NY</state>
        <zipcode>10001</zipcode>
        <phone>212-555-1212</phone>
        <fax>212-555-1212</fax>
    </vendor>
    <shipping>
        <service>UPS</service>
        <method>GROUND</method>
        <deliverydate>2023-05-09</deliverydate>
    </shipping>
    <lineItems>
        <lineitem>
            <quantity>1</quantity>
            <description>Widget One</description>
            <unitprice>10.00</unitprice>
            <amount>10.00</amount>
        </lineitem>
        <lineitem>
            <quantity>3</quantity>
            <description>Widget Two</description>
            <unitprice>5.00</unitprice>
            <amount>15.00</amount>
        </lineitem>
    </lineItems>
    <prices>
        <subtotal>25.00</subtotal>
        <tax>1.50</tax>
        <shipping>5.00</shipping>
        <other>0.00</other>
        <total>31.50</total>
    </prices>
    <comments>Leave at door</comments>
    <payment>
        <amount>0</amount>
        <method>NOT PAID</method>
        <confirmation>None</confirmation>
    </payment>
    <notes/>
</purchaseOrder>`;
        xml = await report.formatXml(formattedData);
        //assert.deepStrictEqual(xml,expected);
    }
```

should save the xml to a file.

```js
async() => {
        const filePath = await report.saveReportSync("purchaseOrder",xml,"xml");
        assert.strictEqual(path.basename(filePath),"purchaseOrder.xml");
    }
```

should format the purchase order.

```js
async() => {
        html = await report.formatHtml(xml);
    }
```

should save the html to a file.

```js
async function(){
        const filePath = await report.saveReportSync("purchaseOrder",html,"html");
        assert.strictEqual(path.basename(filePath),"purchaseOrder.html");
    }
```

<a name="create-a-customer-estimate"></a>
# Create a Customer Estimate
should create an instance of CustomerEstimate.

```js
async function(){
        assert.ok(report instanceof CustomerEstimate);
    }
```

should create a new company.

```js
async function(){
        company_id = await company.add("PRESSPAGE ENTERTAINMENT INC","");
        
        const new_company = new User("company");
        new_company.add(
            {
                company_id: company_id,
                office_id: 1,
                name: "presspage",
                email: "presspage.entertainment@gmail.com",
                password: "password",
                firstname: "PATRICK",
                lastname: "INGLE",
                fullname: "PATRICK O. INGLE",
                phone: "212-879-0758",
                mobile: "352-555-1212",
            }
        )
        assert.strictEqual(company_id,1);
    }
```

should create a new customer.

```js
async function(){
        const new_customer = new User("customer");
        customer_id = await new_customer.add({
            company_id: company_id,
            office_id: 1,
            name: "customer",
            email: "best@customer",
            password: "password1",
            firstname: "John",
            lastname: "Doe",
            fullname: "John A. Doe",
            phone: "212-555-1212",
            mobile: "212-555-1212",
        });
        assert.strictEqual(customer_id,2);
    }
```

should return the customer estimate details.

```js
async() => {
        const dueDate = new Date(date); // Convert input date to a Date object
        dueDate.setDate(dueDate.getDate() + 15); // Add 15 days to the date
        formattedDueDate = dueDate.toISOString().split("T")[0]; // Format as YYYY-MM-DD
        const dateArray = date.split("-");
        const estimate_no = `E-${dateArray[0]}${dateArray[1]}${dateArray[2]}-001`;
        metadata = {
            number: estimate_no,
            date: date,
            company: {
                website: "https://pingleware.support", 
                address1: "PO Box 142814", 
                address2: "", 
                city: "Gainesville", 
                state: "FL", 
                zipcode: "32614-2814", 
                fax: "212-879-0758"
            }, 
            customer: {
                address1: "One Main Street",
                address2: "Apt 1",
                city: "New York",
                state: "NY",
                zipcode: "10001",
                fax: "212-555-1212",
                shipping: {
                    contact: "John A. Doe", 
                    address1: "One Main Street",
                    address2: "Apt 1",
                    city: "New York",
                    state: "NY",
                    zipcode: "10001",
                    phone: "212-555-1212",
                    fax: "212-555-1212"
                }
            }, 
            terms: "Net 15",
            tax: "NY",
            duedate: formattedDueDate,
            lineitems: {
                lineitem: [
                    {
                        quantity: 1,
                        description: "Widget One",
                        unitprice: 10.00,
                        discount: 0,
                        tax: 0.60,
                        total: 10.00
                    },
                    {
                        quantity: 3,
                        description: "Widget Two",
                        unitprice: 5.00,
                        discount: 0,
                        tax: 0.90,
                        total: 15.00
                    }
                ]
            }, 
            comments: "Signature required", 
            prices: {
                subtotal: 25.00, 
                tax: 1.50, 
                shipping: 5.00, 
                other: 0.00, 
                total: 31.50
            },
            payment: {
                amount: 0.00,
                method: 'NOT PAID',
                confirmation: 'None'
            }
        };
        data = await report.retrieveReportDataSync("","",company_id,customer_id,metadata);
        assert.strictEqual(data.number,estimate_no);
    }
```

should format data into array.

```js
async() => {
        const notes = ``;
        formattedData = await report.formatArray(data,notes);
        assert.strictEqual(formattedData.date,date);
        assert.strictEqual(formattedData.duedate,formattedDueDate);
    }
```

should format array into xml.

```js
async () => {
        const dueDate = new Date(date); // Convert input date to a Date object
        const dateArray = date.split("-");
        const estimate_no = `E-${dateArray[0]}${dateArray[1]}${dateArray[2]}-001`;
        const expected = `<?xml version='1.0'?>
<customerEstimate>
    <number>${estimate_no}</number>
    <date>${date}</date>
    <company>
        <name>PRESSPAGE ENTERTAINMENT INC</name>
        <contact>PATRICK INGLE</contact>
        <email>presspage.entertainment@gmail.com</email>
        <phone>212-879-0758</phone>
        <website>https://pingleware.support</website>
        <address1>PO Box 142814</address1>
        <address2/>
        <city>Gainesville</city>
        <state>FL</state>
        <zipcode>32614-2814</zipcode>
        <fax>212-879-0758</fax>
    </company>
    <customer>
        <id>2</id>
        <name>John Doe</name>
        <email>best@customer</email>
        <contact>John Doe</contact>
        <address1>One Main Street</address1>
        <address2>Apt 1</address2>
        <city>New York</city>
        <state>NY</state>
        <zipcode>10001</zipcode>
        <phone>212-555-1212</phone>
        <fax>212-555-1212</fax>
        <shipping>
            <contact>John A. Doe</contact>
            <address1>One Main Street</address1>
            <address2>Apt 1</address2>
            <city>New York</city>
            <state>NY</state>
            <zipcode>10001</zipcode>
            <phone>212-555-1212</phone>
            <fax>212-555-1212</fax>
        </shipping>
    </customer>
    <terms>Net 15</terms>
    <tax>NY</tax>
    <duedate>${formattedDueDate}</duedate>
    <lineitems>
        <lineitem>
            <quantity>1</quantity>
            <description>Widget One</description>
            <unitprice>10</unitprice>
            <discount>0</discount>
            <tax>0.6</tax>
            <total>10</total>
        </lineitem>
        <lineitem>
            <quantity>3</quantity>
            <description>Widget Two</description>
            <unitprice>5</unitprice>
            <discount>0</discount>
            <tax>0.9</tax>
            <total>15</total>
        </lineitem>
    </lineitems>
    <comments>Signature required</comments>
    <prices>
        <subtotal>25</subtotal>
        <tax>1.5</tax>
        <shipping>5</shipping>
        <other>0</other>
        <total>31.5</total>
    </prices>
    <payment>
        <amount>0</amount>
        <method>NOT PAID</method>
        <confirmation>None</confirmation>
    </payment>
</customerEstimate>`;
        xml = await report.formatXml(formattedData);
        assert.deepStrictEqual(xml,expected);
    }
```

should save the xml to a file.

```js
async() => {
        const filePath = await report.saveReportSync("customerEstimate",xml,"xml");
        assert.strictEqual(path.basename(filePath),"customerEstimate.xml");
    }
```

should format the purchase order.

```js
async() => {
        html = await report.formatHtml(xml);
    }
```

should save the html to a file.

```js
async function(){
        const filePath = await report.saveReportSync("customerEstimate",html,"html");
        assert.strictEqual(path.basename(filePath),"customerEstimate.html");
    }
```

<a name="statement-of-cash-flows-report"></a>
# Statement of Cash Flows Report
should create an instance of StatementCashFlows.

```js
async function(){
        assert.ok(report instanceof StatementCashFlows);
    }
```

should create the investment account.

```js
async function(){
        investment = new Asset("Investments","Non-Current Asset","Asset");
    }
```

should create the operating account.

```js
async function(){
        operatingAccount = new Asset("Operating Account","Current Asset","Asset");
    }
```

should add the investment debit entry.

```js
async() => {
        const [ledger_id,journal_id] = await investment.addDebit(date,"Investments",1000,0,0,0,"Investing")
        assert.equal(ledger_id,1);
        assert.equal(journal_id,1);
    }
```

should add the investment credit entry.

```js
async() => {
        const [ledger_id,journal_id] = await investment.addCredit(date,"Investments",500,0,0,0,"Investing")
        assert.equal(ledger_id,2);
        assert.equal(journal_id,2);
    }
```

should add the operating account debit entry.

```js
async() => {
        const [ledger_id,journal_id] = await operatingAccount.addDebit(date,"Operating Account",500,0,0,0,"Financing");
        assert.equal(ledger_id,3);
        assert.equal(journal_id,3);
    }
```

should add the operating account credit entry.

```js
async() => {
        const [ledger_id,journal_id] = await operatingAccount.addCredit(date,"Operating Account",700,0,0,0,"Financing");
        assert.equal(ledger_id,4);
        assert.equal(journal_id,4);
    }
```

should return the cash flow statement.

```js
async function(){
        const expected = [
            {
              transaction_type: 'Financing',
              code: '101',
              name: 'Operating Account',
              type: 'Current Asset',
              base_type: 'Asset',
              debit: 500,
              credit: 700,
              net_cash_flow: 200,
              txdate: date
            },
            {
              transaction_type: 'Investing',
              code: '100',
              name: 'Investments',
              type: 'Non-Current Asset',
              base_type: 'Asset',
              debit: 1000,
              credit: 500,
              net_cash_flow: -500,
              txdate: date
            }
        ];
        data = await report.retrieveReportDataSync();
        assert.deepStrictEqual(data,expected);
    }
```

should format data into array.

```js
async() => {
        const notes = `In our opinion, the statement of cash flows presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 230 Statement of Cash Flows.`;
        const expected = {
            date: dateString,
            starting_balance: 0,
            operating_total: 0,
            investment_total: -500,
            financing_total: 200,
            ending_balance: -300,
            notes: 'In our opinion, the statement of cash flows presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 230 Statement of Cash Flows.'
        };
        formattedData = await report.formatArray(data,notes,starting_balance);
        assert.deepStrictEqual(formattedData,expected);
    }
```

should format array into xml.

```js
async () => {
        const expected = `<?xml version='1.0'?>
<statementCashFlows>
    <date>${dateString}</date>
    <starting_balance>0</starting_balance>
    <operating_total>0</operating_total>
    <investment_total>-500</investment_total>
    <financing_total>200</financing_total>
    <ending_balance>-300</ending_balance>
    <notes>In our opinion, the statement of cash flows presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 230 Statement of Cash Flows.</notes>
</statementCashFlows>`;
        xml = await report.formatXml(formattedData);
        assert.deepStrictEqual(xml,expected);
    }
```

should save the xml to a file.

```js
async() => {
        const filePath = await report.saveReportSync("statementCashFlows",xml,"xml");
        assert.strictEqual(path.basename(filePath),"statementCashFlows.xml");
    }
```

should format the statement of cash flows report.

```js
async() => {
        html = await report.formatHtml(xml);
    }
```

should save the html to a file.

```js
async function(){
        const filePath = await report.saveReportSync("statementCashFlows",html,"html");
        assert.strictEqual(path.basename(filePath),"statementCashFlows.html");
    }
```

<a name="create-formatted-account-payables-aging-report"></a>
# Create formatted Account Payables Aging Report
should create an instance of AccountPayablesAging.

```js
async function(){
        assert.ok(report instanceof AccountPayablesAging);
    }
```

should create vendor one.

```js
async function(){
        vendorOne = new AccountsPayable("Vendor 1");
    }
```

should create vendor two.

```js
async function(){
        vendorTwo = new AccountsPayable("Vendor 2");
    }
```

should add an aged debit 100 days ago for vendor one.

```js
async() => {
        const [ledger_id,journal_id] = await vendorOne.addDebit(date,"",100,due15DaysAgo.toISOString().split("T")[0]);
        assert.equal(ledger_id,1);
        assert.equal(journal_id,1);
    }
```

should add an aged debit 50 days ago for vendor one.

```js
async() => {
        const [ledger_id,journal_id] = await vendorOne.addDebit(date,"",50,due45DaysAgo.toISOString().split("T")[0]);
        assert.equal(ledger_id,2);
        assert.equal(journal_id,2);
    }
```

should add an aged debit 200 days ago for vendor one.

```js
async() => {
        const [ledger_id,journal_id] = await vendorOne.addDebit(date,"",200,due75DaysAgo.toISOString().split("T")[0]);
        assert.equal(ledger_id,3);
        assert.equal(journal_id,3);
    }
```

should add an aged debit 300 days ago for vendor one.

```js
async() => {
        const [ledger_id,journal_id] = await vendorOne.addDebit(date,"",300,due95DaysAgo.toISOString().split("T")[0]);
        assert.equal(ledger_id,4);
        assert.equal(journal_id,4);
    }
```

should add an aged debit 150 days ago for vendor two.

```js
async() => {
        const [ledger_id,journal_id] = await vendorTwo.addDebit(date,"",150,due135DaysAgo.toISOString().split("T")[0]);
        assert.equal(ledger_id,5);
        assert.equal(journal_id,5);
    }
```

should get account payables aging data.

```js
async() => {
        data = await report.retrieveReportDataSync();
        const expected = [
            {
              account_code: 200,
              account_name: 'Vendor 1',
              current: -100,
              past_due_1_30: -50,
              past_due_31_60: -200,
              past_due_61_90: -300,
              past_due_over_90: 0,
              total_outstanding: -650,
              txdate: date
            },
            {
              account_code: 201,
              account_name: 'Vendor 2',
              current: 0,
              past_due_1_30: 0,
              past_due_31_60: 0,
              past_due_61_90: 0,
              past_due_over_90: -150,
              total_outstanding: -150,
              txdate: date
            }
        ];
        assert.deepStrictEqual(data,expected);
    }
```

should format data into array.

```js
async() => {
        const notes = `In our opinion, the account payables aging report presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 310, Receivables.`;
        formattedData = await report.formatArray(data,notes);
        const expected = {
            lineItems: [
              {
                account_code: 200,
                account_name: 'Vendor 1',
                current: -100,
                past_due_1_30: -50,
                past_due_31_60: -200,
                past_due_61_90: -300,
                past_due_over_90: 0,
                total_outstanding: -650,
                txdate: date
              },
              {
                account_code: 201,
                account_name: 'Vendor 2',
                current: 0,
                past_due_1_30: 0,
                past_due_31_60: 0,
                past_due_61_90: 0,
                past_due_over_90: -150,
                total_outstanding: -150,
                txdate: date
              }
            ],
            notes: 'In our opinion, the account payables aging report presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 310, Receivables.'
        };
        assert.deepStrictEqual(formattedData,expected);
    }
```

should format array into xml.

```js
async () => {
        xml = await report.formatXml(formattedData);
        const expected = `<?xml version='1.0'?>
<accountPayablesAging>
    <lineItems>
        <account_code>200</account_code>
        <account_name>Vendor 1</account_name>
        <current>-100</current>
        <past_due_1_30>-50</past_due_1_30>
        <past_due_31_60>-200</past_due_31_60>
        <past_due_61_90>-300</past_due_61_90>
        <past_due_over_90>0</past_due_over_90>
        <total_outstanding>-650</total_outstanding>
        <txdate>${date}</txdate>
    </lineItems>
    <lineItems>
        <account_code>201</account_code>
        <account_name>Vendor 2</account_name>
        <current>0</current>
        <past_due_1_30>0</past_due_1_30>
        <past_due_31_60>0</past_due_31_60>
        <past_due_61_90>0</past_due_61_90>
        <past_due_over_90>-150</past_due_over_90>
        <total_outstanding>-150</total_outstanding>
        <txdate>${date}</txdate>
    </lineItems>
    <notes>In our opinion, the account payables aging report presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 310, Receivables.</notes>
</accountPayablesAging>`;
        assert.deepStrictEqual(xml,expected);
    }
```

should save the xml to a file.

```js
async() => {
        const filePath = await report.saveReportSync("accountPayablesAging",xml,"xml");
        assert.strictEqual(path.basename(filePath),"accountPayablesAging.xml");
    }
```

should format the balance sheet report.

```js
async() => {
        html = await report.formatHtml(xml);
    }
```

should save the html to a file.

```js
async function(){
        const filePath = await report.saveReportSync("accountPayablesAging",html,"html");
        assert.strictEqual(path.basename(filePath),"accountPayablesAging.html");
    }
```

<a name="create-formatted-account-receivables-aging-report"></a>
# Create formatted Account Receivables Aging Report
should create an instance of AccountsReceivablesAging.

```js
async function(){
        assert.ok(report instanceof AccountsReceivablesAging);
    }
```

shouold create customer one.

```js
async function(){
        customerOne = new AccountsReceivable("Customer One");
    }
```

shouold create customer two.

```js
async function(){
        customerTwo = new AccountsReceivable("Customer Two");
    }
```

add an aged debit 500 days ago for customer one.

```js
async() => {
        const [ledger_id,journal_id] = await customerOne.addDebit(date, "", 500, due15DaysAgo.toISOString().split("T")[0]);
        assert.equal(ledger_id,1);
        assert.equal(journal_id,1);
    }
```

add an aged debit 200 days ago for customer one.

```js
async() => {
        const [ledger_id,journal_id] = await customerOne.addDebit(date, "", 200, due45DaysAgo.toISOString().split("T")[0]);
        assert.equal(ledger_id,2);
        assert.equal(journal_id,2);
    }
```

add an aged debit 100 days ago for customer one.

```js
async() => {
        const [ledger_id,journal_id] = await customerOne.addDebit(date, "", 100, due75DaysAgo.toISOString().split("T")[0]);
        assert.equal(ledger_id,3);
        assert.equal(journal_id,3);
    }
```

add an aged debit 50 days ago for customer one.

```js
async() => {
        const [ledger_id,journal_id] = await customerOne.addDebit(date, "", 50, due95DaysAgo.toISOString().split("T")[0]);
        assert.equal(ledger_id,4);
        assert.equal(journal_id,4);
    }
```

add an aged debit 25 days ago for customer one.

```js
async() => {
        const [ledger_id,journal_id] = await customerOne.addDebit(date, "", 25, due135DaysAgo.toISOString().split("T")[0]);
        assert.equal(ledger_id,5);
        assert.equal(journal_id,5);
    }
```

add an aged debit 1000 days ago for customer two.

```js
async() => {
        const [ledger_id,journal_id] = await customerTwo.addDebit(date, "", 1000, due20DaysAgo.toISOString().split("T")[0]);
        assert.equal(ledger_id,6);
        assert.equal(journal_id,6);
    }
```

add an aged debit 300 days ago for customer two.

```js
async() => {
        const [ledger_id,journal_id] = await customerTwo.addDebit(date, "", 300, due50DaysAgo.toISOString().split("T")[0]);
        assert.equal(ledger_id,7);
        assert.equal(journal_id,7);
    }
```

add an aged debit 150 days ago for customer two.

```js
async() => {
        const [ledger_id,journal_id] = await customerTwo.addDebit(date, "", 150, due80DaysAgo.toISOString().split("T")[0]);
        assert.equal(ledger_id,8);
        assert.equal(journal_id,8);
    }
```

should return the account receivables aging report.

```js
async function() {
        data = await report.retrieveReportDataSync();
        const expected = [
            {
              account_code: 100,
              account_name: 'Customer One',
              current: 500,
              past_due_1_30: 200,
              past_due_31_60: 100,
              past_due_61_90: 50,
              past_due_over_90: 25,
              total_outstanding: 875,
              txdate: date
            },
            {
              account_code: 101,
              account_name: 'Customer Two',
              current: 1000,
              past_due_1_30: 300,
              past_due_31_60: 150,
              past_due_61_90: 0,
              past_due_over_90: 0,
              total_outstanding: 1450,
              txdate: date
            }
        ];
        assert.deepStrictEqual(data,expected)
    }
```

should format data into array.

```js
async() => {
        const notes = `In our opinion, the account receivables aging presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 310, Receivables.`;
        formattedData = await report.formatArray(data,notes);
        const expected = {
            lineItems: [
              {
                account_code: 100,
                account_name: 'Customer One',
                current: 500,
                past_due_1_30: 200,
                past_due_31_60: 100,
                past_due_61_90: 50,
                past_due_over_90: 25,
                total_outstanding: 875,
                txdate: date
              },
              {
                account_code: 101,
                account_name: 'Customer Two',
                current: 1000,
                past_due_1_30: 300,
                past_due_31_60: 150,
                past_due_61_90: 0,
                past_due_over_90: 0,
                total_outstanding: 1450,
                txdate: date
              }
            ],
            notes: 'In our opinion, the account receivables aging presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 310, Receivables.'
        };
        assert.deepStrictEqual(formattedData,expected)
    }
```

should format array into xml.

```js
async () => {
        xml = await report.formatXml(formattedData);
        const expected = `<?xml version='1.0'?>
<accountReceivablesAging>
    <lineItems>
        <account_code>100</account_code>
        <account_name>Customer One</account_name>
        <current>500</current>
        <past_due_1_30>200</past_due_1_30>
        <past_due_31_60>100</past_due_31_60>
        <past_due_61_90>50</past_due_61_90>
        <past_due_over_90>25</past_due_over_90>
        <total_outstanding>875</total_outstanding>
        <txdate>${date}</txdate>
    </lineItems>
    <lineItems>
        <account_code>101</account_code>
        <account_name>Customer Two</account_name>
        <current>1000</current>
        <past_due_1_30>300</past_due_1_30>
        <past_due_31_60>150</past_due_31_60>
        <past_due_61_90>0</past_due_61_90>
        <past_due_over_90>0</past_due_over_90>
        <total_outstanding>1450</total_outstanding>
        <txdate>${date}</txdate>
    </lineItems>
    <notes>In our opinion, the account receivables aging presents fairly, in all material respects, the financial position as of the date specified in accordance with FASB ASC Topic 310, Receivables.</notes>
</accountReceivablesAging>`;
        assert.deepStrictEqual(xml,expected);
    }
```

should save the xml to a file.

```js
async() => {
        const filePath = await report.saveReportSync("accountReceivablesAging",xml,"xml");
        assert.strictEqual(path.basename(filePath),"accountReceivablesAging.xml");
    }
```

should format the account receivables aging report.

```js
async() => {
        html = await report.formatHtml(xml);
    }
```

should save the html to a file.

```js
async function(){
        const filePath = await report.saveReportSync("accountReceivablesAging",html,"html");
        assert.strictEqual(path.basename(filePath),"accountReceivablesAging.html");
    }
```

