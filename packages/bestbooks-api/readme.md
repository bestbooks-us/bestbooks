# BestBooks Accounting Application Framework - API

The API module for interfacing with the BestBooks Accounting Application Framework - HELPERS which also imports the CORE module

The **bestbooks.db** sqlite database file is located in the system directory of **.bestbooks** under the current user home directory.

You may import this module into another project or invoke the stndalone server option using the following arguments,

| ARGUMNET | VALUE  | DESCRIPTION                                                                                   |
| -------- | ------ | --------------------------------------------------------------------------------------------- |
| server   | false  | set to true to bypass module.exports and start the server in standalone mode, defaults: false |
| host     | string | the host name or IP address, defaults: localhost. Ignored when server=false                   |
| port     | number | a unused port number, defaults: 5000. Ignored when server=false                              |

The benefit of a standalone API server, will permit a client to reside anywhere on the same network without duplicating accounting entries, By using VPN with VLAN subnetting and a layer 3 switch, you can protect your accounting data from unauthroized access.

![1714690005758](https://github.com/pingleware/bestbooks-api/blob/master/image/readme/1714690005758.png)

# JSON-RPC Server

Using the endpoint of **/,** you will make json-rpc requests. This permits one API route to handle multiple requests

## JSON-RPC Methods

| METHOD | ARGUMENTS | DESCRIPTION                                                               |
| :-----: | :-------: | ------------------------------------------------------------------------- |
|  total  |     -     | obtains the total count of JSON-RPC methods, current;y at **119**. |
|  list  |     -     | obtains a sorted list of all JSON-RPC methods with the total count.       |
| version |     -     | retrieves the pckage.json version number                                  |

The current list of methods is,

```
            "account_types",
            "accountsReceivablePayment",
            "accruedExpense",
            "accruedIncome",
            "accruedIncomePayment",
            "accruedInterest",
            "add",
            "addCredit",
            "addDebit",
            "addFundsToPostageDebitAccount",
            "addJournalTransaction",
            "addTransaction",
            "allocateFundingAccount",
            "asset",
            "badDebt",
            "balance",
            "bankfee",
            "bondDiscount",
            "bondPremium",
            "bondPremiumInterestPayment",
            "bondsIssuedWOAccruedInterest",
            "bondsIssuedWithAccruedInteres",
            "cardPayment",
            "cashDividendDeclared",
            "cashDividendPayable",
            "cashPayment",
            "chartofaccounts",
            "cogs",
            "commissionPaid",
            "commissionPayable",
            "createAccount",
            "createNewUser",
            "credit",
            "customer_estimate",
            "customer_invoice",
            "debit",
            "deferredExpense",
            "deferredRevenue",
            "distribution",
            "dividendDeclared",
            "dividendPaid",
            "editJournalTransaction",
            "editTransaction",
            "encumber",
            "equity",
            "exchangeCryptocurrencyToUSD",
            "exchangeUSDToCryptocurrency",
            "expense",
            "getTransactions",
            "getUsersByType",
            "googleAdsenseEarning",
            "googleAdsensePayout",
            "googleAdsenseReceivePayout",
            "headers",
            "initializeEquity",
            "interestExpense",
            "inventoryFinishedGoods",
            "inventoryPurchase",
            "inventoryRawMaterials",
            "inventoryShrinkage",
            "inventoryShrinkageReserve",
            "inventorySold",
            "inventoryWIP",
            "investment",
            "isJournalInbalance",
            "liability",
            "list",
            "loanPayment",
            "mailer-ReadFromDatabas",
            "mailer-SaveToDatabase",
            "mailer-SendEMail",
            "mailer-base64_decode",
            "mailer-base64_encode",
            "mailer-start_smtp_server",
            "paidInCapitalStock",
            "payAssetsByCheck",
            "payAssetsByCredit",
            "payExpenseByCard",
            "payExpenseByCheck",
            "payrollPayable",
            "postageExpense",
            "prepaidSubscriptions",
            "recognizeDeferredExpense",
            "recognizeDeferredRevenue",
            "recognizePrepaidSubscription",
            "reporting-BalanceSheet",
            "reporting-CustomerEstimate",
            "reporting-IncomeStatement",
            "reporting-NoteToFinancialStatements",
            "reporting-PurchaseOrder",
            "reporting-RetainedEarnings",
            "reporting-StatementCashFlows",
            "reporting-StatementChangeInEquity",
            "reporting-TrialBalance",
            "reporting-array2xml",
            "reporting-copy",
            "reporting-format",
            "reporting-getReportFileName",
            "reporting-getReportRootFileName",
            "reporting-init",
            "reporting-parseString",
            "reporting-transform_xml_xslt",
            "revenue",
            "salesCard",
            "salesCash",
            "salesViaPaypal",
            "securityDepositPaid",
            "securityDepositReceived",
            "softwareLicense",
            "spendFundingAccount",
            "stockDividend",
            "stocksIssuedOtherThanCash",
            "subtract",
            "total",
            "unearnedRevenue",
            "vendor_new_purchase",
            "vendor_update_purchase",
            "version",
            "workingHours"
```

The following functions are available when the **--server** option is **false**.

| FUNCTION     | ARGUMENTS | DESCRIPTION               |
| ------------ | :-------: | ------------------------- |
| start_server | host,port | start the JSON-RPC server |
| stop_server  |     -     | stops the JSON-RPC server |

# Test Driver Development (TDD)
Refer to generateTest.js to create basic mocha test scripts in the test directory based on the defined RPC methods. As additional RPC methods are included, re-running this script, will create test scripts idenitified by their method name, if missing. Existing test scripts are not overwritten.

```sh
npm run create:tests
```
the output,

```sh
Created: test\1-total.test.js
Created: test\2-list.test.js
Created: test\3-version.test.js
Created: test\4-chartofaccounts.test.js
Created: test\5-account_types.test.js
Created: test\6-debit.test.js
Created: test\7-credit.test.js
Created: test\8-balance.test.js
Created: test\9-add.test.js
Created: test\10-subtract.test.js
Created: test\11-headers.test.js
Created: test\12-customer_estimate.test.js
Created: test\13-customer_invoice.test.js
Created: test\14-vendor_new_purchase.test.js
Created: test\15-vendor_update_purchase.test.js
Created: test\16-createAccount.test.js
Created: test\17-createNewUser.test.js
Created: test\18-getUsersByType.test.js
Created: test\19-addCredit.test.js
Created: test\20-addDebit.test.js
Created: test\21-getTransactions.test.js
Created: test\22-addTransaction.test.js
Created: test\23-editTransaction.test.js
Created: test\24-addJournalTransaction.test.js
Created: test\25-editJournalTransaction.test.js
Created: test\26-asset.test.js
Created: test\27-expense.test.js
Created: test\28-liability.test.js
Created: test\29-equity.test.js
Created: test\30-revenue.test.js
Created: test\31-isJournalInbalance.test.js
Created: test\32-investment.test.js
Created: test\33-encumber.test.js
Created: test\34-bankfee.test.js
Created: test\35-loanPayment.test.js
Created: test\36-payAssetsByCheck.test.js
Created: test\37-payAssetsByCredit.test.js
Created: test\38-payExpenseByCheck.test.js
Created: test\39-payExpenseByCard.test.js
Created: test\40-cardPayment.test.js
Created: test\41-cashPayment.test.js
Created: test\42-salesCash.test.js
Created: test\43-salesCard.test.js
Created: test\44-salesViaPaypal.test.js
Created: test\45-accountsReceivablePayment.test.js
Created: test\46-distribution.test.js
Created: test\47-cogs.test.js
Created: test\48-unearnedRevenue.test.js
Created: test\49-badDebt.test.js
Created: test\50-accruedIncome.test.js
Created: test\51-accruedIncomePayment.test.js
Created: test\52-accruedExpense.test.js
Created: test\53-dividendDeclared.test.js
Created: test\54-dividendPaid.test.js
Created: test\55-securityDepositReceived.test.js
Created: test\56-securityDepositPaid.test.js
Created: test\57-deferredRevenue.test.js
Created: test\58-recognizeDeferredRevenue.test.js
Created: test\59-deferredExpense.test.js
Created: test\60-recognizeDeferredExpense.test.js
Created: test\61-prepaidSubscriptions.test.js
Created: test\62-recognizePrepaidSubscription.test.js
Created: test\63-paidInCapitalStock.test.js
Created: test\64-stockDividend.test.js
Created: test\65-cashDividendDeclared.test.js
Created: test\66-cashDividendPayable.test.js
Created: test\67-stocksIssuedOtherThanCash.test.js
Created: test\68-workingHours.test.js
Created: test\69-payrollPayable.test.js
Created: test\70-accruedInterest.test.js
Created: test\71-interestExpense.test.js
Created: test\72-bondsIssuedWOAccruedInterest.test.js
Created: test\73-bondsIssuedWithAccruedInteres.test.js
Created: test\74-bondPremium.test.js
Created: test\75-bondPremiumInterestPayment.test.js
Created: test\76-bondDiscount.test.js
Created: test\77-inventoryPurchase.test.js
Created: test\78-inventorySold.test.js
Created: test\79-inventoryShrinkage.test.js
Created: test\80-inventoryShrinkageReserve.test.js
Created: test\81-initializeEquity.test.js
Created: test\82-inventoryRawMaterials.test.js
Created: test\83-inventoryWIP.test.js
Created: test\84-inventoryFinishedGoods.test.js
Created: test\85-commissionPayable.test.js
Created: test\86-commissionPaid.test.js
Created: test\87-allocateFundingAccount.test.js
Created: test\88-spendFundingAccount.test.js
Created: test\89-softwareLicense.test.js
Created: test\90-exchangeCryptocurrencyToUSD.test.js
Created: test\91-exchangeUSDToCryptocurrency.test.js
Created: test\92-googleAdsenseEarning.test.js
Created: test\93-googleAdsensePayout.test.js
Created: test\94-googleAdsenseReceivePayout.test.js
Created: test\95-addFundsToPostageDebitAccount.test.js
Created: test\96-postageExpense.test.js
Created: test\97-mailer-start_smtp_server.test.js
Created: test\98-mailer-base64_encode.test.js
Created: test\99-mailer-base64_decode.test.js
Created: test\100-mailer-SendEMail.test.js
Created: test\101-mailer-SaveToDatabase.test.js
Created: test\102-mailer-ReadFromDatabas.test.js
Created: test\103-reporting-init.test.js
Created: test\104-reporting-copy.test.js
Created: test\105-reporting-BalanceSheet.test.js
Created: test\106-reporting-IncomeStatement.test.js
Created: test\107-reporting-TrialBalance.test.js
Created: test\108-reporting-NoteToFinancialStatements.test.js
Created: test\109-reporting-StatementCashFlows.test.js
Created: test\110-reporting-StatementChangeInEquity.test.js
Created: test\111-reporting-RetainedEarnings.test.js
Created: test\112-reporting-PurchaseOrder.test.js
Created: test\113-reporting-CustomerEstimate.test.js
Created: test\114-reporting-parseString.test.js
Created: test\115-reporting-getReportFileName.test.js
Created: test\116-reporting-getReportRootFileName.test.js
Created: test\117-reporting-transform_xml_xslt.test.js
Created: test\118-reporting-format.test.js
Created: test\119-reporting-array2xml.test.js
Created: test\120-receipt.test.js
```

example of the test\1-total.test.js,

```sh
'use strict';
const assert = require('assert');
const axios = require('axios');
const {
  rpcServer,
  start_server,
  stop_server
} = require('../index');
const ip = require('ip');

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const host = ip.address();
const port = 3000; // Adjust the port as necessary

describe('RPC method of total Testing', () => {
  let date, dateString;
  const endpoint = 'http://' + host + ':' + port + '/';
  const jsonRpcRequest = {
      jsonrpc: '2.0',
      method: 'total',
      params: [], // Add appropriate parameters for the method
      id: 1
  };

  before(async()=>{
    date = new Date().toISOString().split("T")[0];
    dateString = new Date().toDateString();
    start_server();
  })

  beforeEach(async function() {
    await delay(1000); // Delay of 1 second before each test
  });

  after(async()=>{
    stop_server();
  })

  it('should verify rpcServer is running', () => {
    assert.ok(rpcServer, 'rpcServer should be defined');
  });

  it('should verify total JSON-RPC method does exist', () => {
    // Sample test
    assert.ok(rpcServer.methods.has('total'), 'total method should exist in rpcServer');
  });

  // TODO: insert specific test case for the JSON-RPC method below

  // TODO: add specific test case verification for the total method
  it('should return a valid response from total', async () => {
    const response = await axios.post(endpoint, jsonRpcRequest);
    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.data.jsonrpc, '2.0');
    assert.strictEqual(response.data.id, 1);
    assert.strictEqual(response.data.result.success, true);
    // Add more specific assertions based on expected response
  });

  it('should fail gracefully when params are invalid', async function () {
    const badRequest = { ...jsonRpcRequest, params: ['unexpected'] };
    const response = await axios.post(endpoint, badRequest);
    
    // Assuming your implementation handles param validation and returns a failure result
    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.data.jsonrpc, '2.0');
    assert.strictEqual(response.data.id, 1);
    assert.strictEqual(response.data.result.success, false);
  });
});
```

# End of Life Doctrine

When a piece of software is useful there should never be an end-of-life doctrine. The goal of this software is to achieve immortality ;). When this software has reached that stage, this project may appear abandon but the opposit is true. This software has achieve that state where maintenance is no longer required.

Patrick O. Ingle
