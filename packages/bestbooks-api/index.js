"use strict"
const yargs = require('yargs/yargs')
const { hideBin } = require('yargs/helpers')
const argv = yargs(hideBin(process.argv))
.option('server', {
    type: 'boolean',
    description: 'Start standalone server',
    default: false,
    required: false
})
.option('host', {
    type: 'string',
    description: 'standalone server host name to bind',
    default: 'localhost',
    required: false
})
.option('port', {
    type: 'number',
    description: 'standalone server port to bind',
    default: 5000,
    required: false
})
.parse()


const {
    ChartOfAccounts,
    AccountTypes,
    Ledger } = require("@pingleware/bestbooks-core");
const {
    createAccount,
    getUsersByType,
    addCredit,
    addDebit,
    addJournalTransaction,
    editJournalTransaction,
    asset,
    expense,
    liability,
    equity,
    revenue,
    isJournalInbalance,
    investment,
    encumber,
    bankfee,
    loanPayment,
    payAssetsByCheck,
    payAssetsByCredit,
    payExpenseByCheck,
    payExpenseByCard,
    cardPayment,
    cashPayment,
    salesCash,
    salesCard,
    salesViaPaypal,
    accountsReceivablePayment,
    distribution,
    COGS,
    unearnedRevenue,
    badDebt,
    accruedIncome,
    accruedIncomePayment,
    accruedExpense,
    dividendDeclared,
    dividendPaid,
    securityDepositReceived,
    securityDepositPaid,
    deferredRevenue,
    recognizeDeferredRevenue,
    deferredExpense,
    recognizeDeferredExpense,
    prepaidSubscriptions,
    recognizePrepaidSubscription,
    paidInCapitalStock,
    stockDividend,
    cashDividendDeclared,
    cashDividendPayable,
    stocksIssuedOtherThanCash,
    workingHours,
    payrollPayable,
    accruedInterest,
    interestExpense,
    bondsIssuedWOAccruedInterest,
    bondsIssuedWithAccruedInterest,
    bondPremium,
    bondPremiumInterestPayment,
    bondDiscount,
    initializeEquity,
    commissionPayable,
    commissionPaid,
    allocateFundingAccount,
    spendFundingAccount,
    softwareLicense,
    exchangeCryptocurrencyToUSD,
    exchangeUSDToCryptocurrency,
    googleAdsenseEarning,
    googleAdsensePayout,
    googleAdsenseReceivePayout,
    addFundsToPostageDebitAccount,
    postageExpense,
} = require("@pingleware/bestbooks-helpers");
const {
    start_smtp_server,
    base64_encode,
    base64_decode,
    SendEMail,
    SaveToDatabase,
    ReadFromDatabase
} = require('@pingleware/bestbooks-mailer');
const {
    init,
    copy,
    BalanceSheet,
    IncomeStatement,
    TrialBalance,
    NoteToFinancialStatements,
    StatementCashFlows,
    StatementChangeInEquity,
    PurchaseOrder,
    CustomerEstimate,
    parseString,
    getReportFileName,
    getReportRootFileName,
    transform_xml_xslt,
    format,
    array2xml
} = require('@pingleware/bestbooks-reports');

const express = require("express");
const cors = require("cors");

const rest = express();
const { JSONRPCServer } = require("json-rpc-2.0");
const { 
    Asset,
    Liability,
    Equity,
    Revenue,
    Expense,
} = require('@pingleware/bestbooks-core');
const { resolve } = require('@pingleware/bestbooks-mailer/dns');

// Create a JSON-RPC server
const rpcServer = new JSONRPCServer();


var server = null;

rest.use(cors());
rest.use(express.json());
rest.use(express.urlencoded({ extended: true }));

rest.post('/', async (req, res) => {
    /**
     * The JSON-RPC request object received from the client.
     * @type {Object}
     * @property {string} jsonrpc - The version of the JSON-RPC protocol.
     * @property {string} method - The name of the method to be invoked.
     * @property {Object|Array} [params] - The parameters to be passed to the method.
     * @property {string|number|null} [id] - An identifier established by the client.
     */
    const jsonRPCRequest = req.body;
    // server.receive takes a JSON-RPC request and returns a promise of a JSON-RPC response.
    // It can also receive an array of requests, in which case it may return an array of responses.
    // Alternatively, you can use server.receiveJSON, which takes JSON string as is (in this case req.body).
    rpcServer.receive(jsonRPCRequest).then((jsonRPCResponse) => {
      if (jsonRPCResponse) {
        res.json(jsonRPCResponse);
      } else {
        // If response is absent, it was a JSON-RPC notification method.
        // Respond with no content status (204).
        res.sendStatus(204);
      }
    });
})

rpcServer.addMethod("company.add", async ([json]) => {
    const data = JSON.parse(json);

    return new Promise(async (resolve, reject) => {
        const { Company, Model } = require("@pingleware/bestbooks-core");

        const company = new Company();
        const { lastID, changes } = company.add(data.name, data.note);
        const model = new Model();
        const sql = `INSERT INTO company_metadata (company_id) VALUES (${lastID});`;

        model.insert(sql, function () {
            resolve({
                success: true,
                result: {
                    lastID,
                    changes
                }
            });
        });
    });
});

rpcServer.addMethod("company.update", async ([json]) => {
    var data = JSON.parse(json);

    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        var sql = `UPDATE company_metadata SET address1='${data.address1}',address2='${data.address2}',city='${data.city}',state='${data.state}',zipcode='${data.zipcode}',contact='${data.contact}',email='${data.email}',phone='${data.phone}',fax='${data.fax}',website='${data.website}' WHERE company_id=${data.id};`;
        model.insert(sql,function(results){
            resolve({
                    success: true,
                    results
                });
        })
    });
});

rpcServer.addMethod("company.all", async ([]) => {
    return new Promise((resolve, reject) => {
        const company = new Company();
        company.getCompanies(function(companies){
            resolve({
                success: true,
                companies: companies
            });        
        });
    });
});

rpcServer.addMethod("customer.all", async([company_id]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        const model = new Model();
        //get customers
        model.query(`SELECT * FROM customer WHERE companf_id=${company_id}`,function(rows){
            //localStorage.setItem('customers',JSON.stringify(rows));
            resolve({
                success: true,
                rows: rows
            });
        });  
    })
})

rpcServer.addMethod("salestax.jurisdictions.all", async ([params]) => {
    return new Promise((resolve, reject) => {

    });
});
rpcServer.addMethod("salestax.jurisdictions.add", async ([sql]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        model.query(sql,function(rows){
            resolve({
                success: true,
                rows: rows
            })
        });
    });
});
rpcServer.addMethod("payment_terms.all", async ([params]) => {
    return new Promise((resolve, reject) => {
        
    });
});
rpcServer.addMethod("payment_terms.add", async ([sql]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        model.query(sql,function(rows){
            resolve({
                success: true,
                rows: rows
            })
        })
    });
});
rpcServer.addMethod("products.resale.all", async ([params]) => {
    return new Promise((resolve, reject) => {
        
    });
});
rpcServer.addMethod("products.resale.add", async ([sql]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        model.insert(sql,function(results){
            resolve({
                success: true,
                status: results
            })
        });
    });
});
rpcServer.addMethod("services.resale.all", async ([params]) => {
    return new Promise((resolve, reject) => {
        
    });
});
rpcServer.addMethod("services.resale.add", async ([sql]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        model.insert(sql,function(results){
            resolve({
                success: true,
                status: results
            })
        });        
    });
});
rpcServer.addMethod("chartofaccounts.add", async ([params]) => {
    var data = JSON.parse(json);

    return new Promise((resolve, reject) => {
        const { ChartOfAccounts } = require("@pingleware/bestbooks-core");
        var coa = new ChartOfAccounts();
        let lastID = coa.add(data.name,data.type,data.company);
        resolve({
            success: true,
            lastID: lastID
        })
    });
});
rpcServer.addMethod("chartofaccounts.delete", async ([name]) => {
    return new Promise((resolve, reject) => {
        const { ChartOfAccounts } = require("@pingleware/bestbooks-core");
        var coa = new ChartOfAccounts();
        var status = coa.remove(name);
        resolve({
            success: true,
            status: status
        })        
    });
});
rpcServer.addMethod("chartofaccounts.all", async ([company_id]) => {
    return new Promise((resolve, reject) => {
        const { ChartOfAccounts } = require("@pingleware/bestbooks-core");
        var coa = new ChartOfAccounts();
        coa.getList(company_id, function(accounts){
            resolve({
                success: true,
                accounts: accounts
            })
        });        
    });
});
rpcServer.addMethod("budget.names.update", async ([json]) => {
    var params = JSON.parse(json);

    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        var sql = `UPDATE accounts SET Bud01=${params.budget_01},
                                        Bud02=${params.budget_02},
                                        Bud03=${params.budget_03},
                                        Bud04=${params.budget_04},
                                        Bud05=${params.budget_05},
                                        Bud06=${params.budget_06},
                                        Bud07=${params.budget_07},
                                        Bud08=${params.budget_08},
                                        Bud09=${params.budget_09},
                                        Bud10=${params.budget_10},
                                        Bud11=${params.budget_11},
                                        Bud12=${params.budget_12},
                                        Bud13=${params.budget_13},
                                        Bud14=${params.budget_14},
                                        Bud15=${params.budget_15},
                                        Bud16=${params.budget_16},
                                        Bud17=${params.budget_17},
                                        Bud18=${params.budget_18},
                                        Bud19=${params.budget_19},
                                        Bud20=${params.budget_20},
                                        Bud21=${params.budget_21},
                                        Bud22=${params.budget_22},
                                        Bud23=${params.budget_23},
                                        Bud24=${params.budget_24} 
                                        WHERE id=${params.account}`;
        var result = model.updateSync(sql);
        resolve({
            success: true,
            result: result
        })        
    });
});
rpcServer.addMethod("budget.names.retrieve", async ([params]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        var sql = `SELECT Bud01,Bud02,Bud03,Bud04,Bud05,Bud06,Bud07,Bud08,Bud09,Bud10,Bud11,Bud12,Bud13,Bud14,Bud15,Bud16,Bud17,Bud18,Bud19,Bud20,Bud21,Bud22,Bud23,Bud24 FROM accounts WHERE id=${id};`;
        model.query(sql, function(data){
            resolve({
                success: true,
                data: data
            })
        })        
    });
});
rpcServer.addMethod("budget.balances.update", async ([params]) => {
    var params = JSON.parse(json);

    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        var sql = `UPDATE accounts SET Bal01=${params.balance_01},
                                        Bal02=${params.balance_02},
                                        Bal03=${params.balance_03},
                                        Bal04=${params.balance_04},
                                        Bal05=${params.balance_05},
                                        Bal06=${params.balance_06},
                                        Bal07=${params.balance_07},
                                        Bal08=${params.balance_08},
                                        Bal09=${params.balance_09},
                                        Bal10=${params.balance_10},
                                        Bal11=${params.balance_11},
                                        Bal12=${params.balance_12},
                                        Bal13=${params.balance_13},
                                        Bal14=${params.balance_14},
                                        Bal15=${params.balance_15},
                                        Bal16=${params.balance_16},
                                        Bal17=${params.balance_17},
                                        Bal18=${params.balance_18},
                                        Bal19=${params.balance_19},
                                        Bal20=${params.balance_20},
                                        Bal21=${params.balance_21},
                                        Bal22=${params.balance_22},
                                        Bal23=${params.balance_23},
                                        Bal24=${params.balance_24} 
                                        WHERE id=${params.account}`;

        
        var result = model.updateSync(sql);
    
        resolve({
            success: true,
            result: result
        })
    });
});
rpcServer.addMethod("budget.balances.retrieve", async ([id]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        var sql = `SELECT Bal01,Bal02,Bal03,Bal04,Bal05,Bal06,Bal07,Bal08,Bal09,Bal10,Bal11,Bal12,Bal13,Bal14,Bal15,Bal16,Bal17,Bal18,Bal19,Bal20,Bal21,Bal22,Bal23,Bal24 FROM accounts WHERE id=${id};`;
        model.query(sql, function(data){
            resolve({
                success: true,
                data: data
            })
        });        
    });
});
rpcServer.addMethod("ledger.transaction.add", async ([json]) => {
    var data = JSON.parse(json);

    return new Promise((resolve, reject) => {
        const { addTransaction } = require("@pingleware/bestbooks-helpers");
        var date = new Date(data.date + ' ' + data.time);
        var txdate = date.toISOString();
        if (data.id > 0) {
            const { Model } = require("@pingleware/bestbooks-core");
            var model = new Model();
            var balance = Number(data.debit) - Number(data.credit);
            var sql = `UPDATE ledger SET company_id=${Number(data.company)},account_name='${data.name}',txdate='${txdate}',note='${data.description}',ref=${data.ref},debit=${Number(data.debit)},credit=${Number(data.credit)},balance=${balance} WHERE id=${data.id};`;
            model.insert(sql, function(results){
            ipc.mainWindow.webContents.send("add_transaction",JSON.stringify(results));
            });
        } else {
            addTransaction(data.name,data.type,txdate,data.description,data.debit,data.credit,
                function(status){
                    resolve({
                        success: true,
                        status: status
                    })
                },data.company,0);        
        }        
    });
});
rpcServer.addMethod("ledger.transaction.retrieve", async ([params]) => {
    return new Promise((resolve, reject) => {
        
    });
});
rpcServer.addMethod("ledger.transactions.retrieve", async ([json]) => {
    var params = JSON.parse(json);

    return new Promise((resolve, reject) => {
        var company_id = params.company;
        var start = params.start;
        var limit = params.limit;
        var start_date = params.start_date;
        var end_date = params.end_date;
        // SELECT id,account_name,account_code,note,ref,debit,credit,balance FROM ledger WHERE company_id=1
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        var between = ``;
        if (start_date.length > 0 && end_date.length > 0) {
            between = ` AND txdate >= ${start_date} AND txdate < ${end_date}`;
        } else if (start_date.length > 0 && end_date.length == 0) {
            between = ` AND txdate >= ${start_date} `;
        } else if (start_date.length == 0 && end_date.length > 0) {
            between = ` AND txdate < ${end_date}`;
        }
        var sql = `SELECT id,txdate AS date,account_name AS name,account_code AS code,note,ref,debit,credit,balance,(SELECT COUNT(id) FROM Ledger WHERE company_id=${company_id}) ${between} AS total FROM ledger WHERE company_id=${company_id} LIMIT ${start},${limit};`;
        model.query(sql, function(results){
            resolve({
                success: true,
                data: results
            })
        })        
    });
});
rpcServer.addMethod("ledger.transaction.delete", async ([id]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        var sql = `DELETE FROM ledger WHERE id=${id};`;
        model.insert(sql, function(results){
            resolve({
                success: true,
                data: results
            })
        });        
    });
});
rpcServer.addMethod("ledger.transaction.debit", async ([params]) => {
    return new Promise((resolve, reject) => {
        
    });
});
rpcServer.addMethod("ledger.transaction.credit", async ([params]) => {
    return new Promise((resolve, reject) => {
        
    });
});
rpcServer.addMethod("ledger.balance", async ([params]) => {
    return new Promise((resolve, reject) => {
        
    });
});
rpcServer.addMethod("journal.transaction.add", async ([params]) => {
    var params = JSON.parse(json);

    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        var date = new Date(params.date + ' ' + params.time);
        var txdate = date.toISOString();
        var sql = `INSERT INTO journal (company_id,office_id,txdate,account,ref,debit,credit) 
                    VALUES (${params.company},${params.office},'${txdate}','${params.name}',${Number(params.ref)},${Number(params.debit)},${Number(params.credit)});`;

        if (params.id > 0) {
            sql = `UPDATE journal SET txdate='${txdate}',account='${params.name}',ref=${Number(params.ref)},debit=${Number(params.debit)},credit=${Number(params.credit)} WHERE id=${params.id};`
        }
        model.insert(sql,function(results){
            resolve({
                success: true,
                data: results
            })
        });        
    });
});
rpcServer.addMethod("journal.transaction.retrieve", async ([company_id]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        var sql = `SELECT * FROM journal WHERE company_id=${company_id}`;
        model.query(sql, function(results){
            resolve({
                success: true,
                data: results
            })
        });       
    });
});
rpcServer.addMethod("journal.transactions.retrieve", async ([params]) => {
    return new Promise((resolve, reject) => {
        
    });
});
rpcServer.addMethod("journal.transaction.delete", async ([id]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        var sql = `DELETE FROM journal WHERE id=${id};`;
        model.insert(sql, function(results){
            resolve({
                success: true,
                status: results
            })
        });        
    });
});
rpcServer.addMethod("journal.in_balance", async ([params]) => {
    return new Promise((resolve, reject) => {
        
    });
});
rpcServer.addMethod("report.balancesheet", async ([params]) => {
    return new Promise((resolve, reject) => {
        const { BalanceSheet } = require("@pingleware/bestbooks-reports");
        var params = JSON.parse(json);
        var data = BalanceSheet.retrieveReportData(params.startDate,params.endDate);
        resolve({
            success: true,
            data: data
        })        
    });
});
rpcServer.addMethod("report.incomestatement", async ([params]) => {
    return new Promise((resolve, reject) => {
        const { IncomeStatement } = require("@pingleware/bestbooks-reports");
        var params = JSON.parse(json);
        var data = IncomeStatement.retrieveReportData(params.startDate,params.endDate);
        resolve({
            success: true,
            data: data
        })        
    });
});
rpcServer.addMethod("report.trialbalance", async ([params]) => {
    return new Promise((resolve, reject) => {
        const { TrialBalance } = require("@pingleware/bestbooks-reports");
        var params = JSON.parse(json);
        var data = TrialBalance.retrieveReportData(params.startDate,params.endDate);
        resolve({
            success: true,
            data: data
        })        
    });
});
rpcServer.addMethod("report.purchaseorder", async ([params]) => {
    return new Promise((resolve, reject) => {
        
    });
});
rpcServer.addMethod("invoice.number.new", async ([params]) => {
    return new Promise((resolve, reject) => {
        var sql = `SELECT count(id) AS total FROM invoice;`;
        const { Model } = require("@pingleware/bestbooks-core");
        const model = new Model();
        model.query(sql,function(rows){
            var invoice_num = `0000${Number(rows[0].total) + 1}`.substring(-4);
            var now = new Date().toISOString().split("T")[0].replace("-","");
            invoice_num = `${params}${now}-${invoice_num}`;
            resolve({
                success: true,
                invoice_num: invoice_num
            })
        });        
    });
});
rpcServer.addMethod("purchaseorder.all", async ([params]) => {
    return new Promise((resolve, reject) => {
        var sql = `SELECT * FROM report WHERE name='purchase-order' ORDER BY txdate DESC;`;    
        const { Model } = require("@pingleware/bestbooks-core");
        const model = new Model();
        model.query(sql,function(rows){
            resolve({
                success: true,
                rows: rows
            })
        });
    });
});
rpcServer.addMethod("purchaseorder.number.new", async ([params]) => {
    return new Promise((resolve, reject) => {
        var sql = `SELECT count(id) AS total FROM purchase;`;
        const { Model } = require("@pingleware/bestbooks-core");
        const model = new Model();
        model.query(sql,function(rows){
            var purchaseorder_num = `000000${Number(rows[0].total) + 1}`.substring(-6);
            var now = new Date().toISOString().split("T")[0].replace("-","");
            purchaseorder_num = `${params}${now}-${purchaseorder_num}`;
            resolve({
                success: true,
                purchaseorder_num: purchaseorder_num
            })
        });
    });
});
rpcServer.addMethod("purchaseorder.transform", async ([params]) => {
    return new Promise((resolve, reject) => {
        const { init, PurchaseOrder } = require("@pingleware/bestbooks-reports");
        init();
        const purchaseOrder = new PurchaseOrder();
        purchaseOrder.createReportFromXML(xml,function(html){
            resolve({
                success: true,
                html: html
            })
        })    
    });
});

rpcServer.addMethod("estimate.save", async ([params]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");

        var model = new Model();
        model.insert(params.sql,function(results){
            resolve({
                success: true,
                status: results
            })
        });        
    });
});
rpcServer.addMethod("estimate.all", async ([]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        const model = new Model();
        model.query(sql,function(results){
            resolve({
                success: true,
                data: results
            })
        });
    });
});
rpcServer.addMethod("estimate.send", async ([params]) => {
    return new Promise((resolve, reject) => {
        const { CustomerEstimate } = require("@pingleware/bestbooks-reports");
        //const { SendEMail, SaveToDatabase } = require("@pingleware/bestbooks-mailer");

        var recipient = params.customer.email;

        var customer_contact = params.customer.name;
        if (params.customer.poc_firstname && params.customer.poc_lastname) {
            customer_contact = params.customer.poc_firstname + ' ' + params.customer.poc_lastname;
        }
        var ship_phone = params.customer.phone;
        if (params.customer.ship_phone) {
            ship_phone = params.customer.ship_phone;
        }

        var customerEstimateInfo = {
            number: params.form.estimate_invnum,
            date: params.txdate,
            company: {
                name: params.company.name,
                contact: params.company.contact, 
                email: params.company.email, 
                website: params.company.website, 
                address1: params.company.address1, 
                address2: params.company.address2, 
                city: params.company.city, 
                state: params.company.state, 
                zipcode: params.company.zipcode, 
                phone: params.company.phone, 
                fax: params.company.fax
            }, 
            customer: {
                id: params.customer.id,
                name: params.customer.name,
                email: recipient,
                contact: customer_contact,
                address1: params.customer.address_1,
                address2: params.customer.address_2,
                city: params.customer.city,
                state: params.customer.state,
                zipcode: params.customer.postalCode,
                phone: params.customer.phone,
                fax: params.customer.fax,
                shipping: {
                    contact: customer_contact, 
                    address1: params.customer.ship_address_1,
                    address2: params.customer.ship_address_2,
                    city: params.customer.ship_city,
                    state: params.customer.ship_state,
                    zipcode: params.customer.ship_postalCode,
                    phone: ship_phone,
                    fax: params.customer.fax
                }
            }, 
            terms: params.form.net_terms,
            tax: params.form.tax_jurisdiction,
            duedate: params.form.due_date,
            lineitems: {
                lineitem: []
            }, 
            comments: params.form.add_terms, 
            prices: {
                subtotal: Number(params.prices.subtotal).toFixed(2), 
                tax: Number(params.prices.tax).toFixed(2), 
                shipping: Number(params.prices.shipping).toFixed(2), 
                other: Number(params.prices.other).toFixed(2), 
                total: Number(params.prices.total).toFixed(2)
            },
            payment: {
                amount: 0.00,
                method: 'NOT PAID',
                confirmation: 'None'
            }
        };
        var lineitems = [];
        for (let i=1; i <= Number(params.form.estimate_items); i++) {
            lineitems.push(
                {
                    quantity: Number(params.form[`item_qty_${i}`]),
                    description: params.form[`item_desc_${i}`],
                    unitprice: Number(params.form[`item_price_${i}`]).toFixed(2),
                    discount: Number(params.form[`item_disc_${i}`]).toFixed(2),
                    tax: Number(params.form[`item_tax_${i}`]).toFixed(2),
                    total: Number(params.form[`item_total_${i}`]).toFixed(2)
                }
            )
        }
        customerEstimateInfo.lineitems.lineitem = lineitems;
        var customerEstimate = new CustomerEstimate();

        customerEstimate.createReport(customerEstimateInfo,function(html){
            fs.writeFileSync('customer-estimate.html',html);
            var subject = `New Estimate #${params.formObject.invoice_num}`;
            SendEMail(company.sender,recipient,subject,message,25,function(results){
                SaveToDatabase("sent",company.sender,recipient,customerEstimateInfo.date,subject,html,html.envelop,function(results){
                    resolve(results);
                })
            });    
        });
        
    });
});
rpcServer.addMethod("sql.query", async ([sql]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        model.query(sql,function(rows){
            resolve({
                success: true,
                rows: rows
            })
        });
    });
});
rpcServer.addMethod("sql.insert", async ([sql]) => {
    return new Promise((resolve, reject) => {
        const { Model } = require("@pingleware/bestbooks-core");
        var model = new Model();
        model.insert(sql,function(results){
            resolve({
                success: true,
                data: results
            })
        })        
    });
});


rpcServer.addMethod('total', async ([]) => {
    try {
        /**
         * The number of methods registered in the RPC server's name-to-method dictionary.
         * @type {number}
         */
        const methodCount = Object.keys(rpcServer.nameToMethodDictionary).length;
       return({success: true, total: methodCount})    
    } catch(err) {
        return({success: false, message: err.message});
    }
})

rpcServer.addMethod('list', async ([]) => {
    try {
        /**
         * Retrieves a sorted array of method names from the RPC server's name-to-method dictionary.
         *
         * @type {string[]}
         */
        const methods = Object.keys(rpcServer.nameToMethodDictionary).slice().sort();
       return({success: true, methods: methods, total: methods.length})    
    } catch(err) {
        return({success: false, message: err.message});
    }
})

// Define a sample method
rpcServer.addMethod('version', ([]) => {
    /**
     * The `pkg` object contains the parsed contents of the local `package.json` file.
     * It typically includes metadata about the project such as name, version, dependencies, scripts, and more.
     * 
     * @type {Object}
     * @property {string} name - The name of the package.
     * @property {string} version - The version of the package.
     * @property {string} description - A brief description of the package.
     * @property {Object} dependencies - An object listing package dependencies.
     * @property {Object} devDependencies - An object listing development dependencies.
     * @property {Object} scripts - An object containing script commands.
     * @property {string} main - The entry point of the package.
     * @property {string} author - The author of the package.
     * @property {string} license - The license of the package.
     * // ...other properties as defined in package.json
     */
    const pkg = require('./package.json');
    return({success: true, version: pkg.version});
});

rpcServer.addMethod('chartofaccounts', async ([companyId]) => {
    if (companyId === null || typeof companyId === "undefined") {
        return { success: false, error: "companyId is required" };
    }
    const coa = new ChartOfAccounts();
    const accounts = await coa.getListSync(companyId);
    return { success: true, accounts: accounts };
})
rpcServer.addMethod('account_types', () => {
    return({success: true, account_type: AccountTypes });
});
rpcServer.addMethod('debit', async ([account_name, account_type, date, description, amount, company_id, office_id]) => {
    try {
        // Parse and validate amount
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount)) {
            return { success: false, error: 'Invalid amount format' };
        }

        // Initialize account
        let account;
        switch (account_type) {
            case 'Asset':
                account = new Asset(account_name);
                break;
            case 'Liability':
                account = new Liability(account_name);
                break;
            case 'Equity':
                account = new Equity(account_name);
                break;
            case 'Revenue':
                account = new Revenue(account_name);
                break;
            case 'Expense':
                account = new Expense(account_name);
                break;
            default:
                return { success: false, error: `Unknown account type: ${account_type}` };
        }

        // Call the addDebit function
        const status = await addDebit(account, date, description, parsedAmount, company_id, office_id);

        return { success: true, status: status };

    } catch (err) {
        console.error('Error in debit method:', err);
        return { success: false, error: err.message };
    }
});
rpcServer.addMethod('credit',async ([account_name, account_type, date, description, amount, company_id, office_id]) => {
    try {
        // Parse and validate amount
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount)) {
            return { success: false, error: 'Invalid amount format' };
        }

        // Initialize account
        let account;
        switch (account_type) {
            case 'Asset':
                account = new Asset(account_name);
                break;
            case 'Liability':
                account = new Liability(account_name);
                break;
            case 'Equity':
                account = new Equity(account_name);
                break;
            case 'Revenue':
                account = new Revenue(account_name);
                break;
            case 'Expense':
                account = new Expense(account_name);
                break;
            default:
                return { success: false, error: `Unknown account type: ${account_type}` };
        }

        // Call the addDebit function
        /**
         * The result of the addCredit operation.
         * @type {any}
         * @typedef {Object|boolean|number|string|null} status
         * @description Indicates the outcome of adding credit to the account. The exact type and structure depend on the implementation of addCredit.
         */
        const status = await addCredit(account, date, description, parsedAmount, company_id, office_id);

        return { success: true, status: status };

    } catch (err) {
        console.error('Error in credit method:', err);
        return { success: false, error: err.message };
    }
});
rpcServer.addMethod('balance',async ([account_name,account_type]) => {
    const ledger = new Ledger(account_name,account_type);
    return({success: true, balance: await ledger.getBalance()});
});
rpcServer.addMethod('add', ([adder,addend]) => {
    return({success: true, sum: Number(adder) + Number(addend)});
});
rpcServer.addMethod('subtract', ([subtractor,subtractend]) => {
    return({success: true, difference: Number(subtractor) - Number(subtractend)});
});
rpcServer.addMethod('headers', async ([]) => {
    return({success: false, message: "NOT IMPLEMENTED"});
})

/**
 * Sharing a Customer Invoice
 * 
 * using mod_proxy, setup a proxy redirect from your publicly accessible URL to the /customer/estimate server API
 */
rpcServer.addMethod('customer_estimate', ([num]) => {
    return({success: false, message: "NOT IMPLEMENTED"});
});
rpcServer.addMethod('customer_invoice', ([num]) => {
    return({success: false, message: "NOT IMPLEMENTED"});
});

/**
 * Sharing a Purchase Order
 */
// share a vendor purchase order
rpcServer.addMethod('vendor_new_purchase', ([num]) => {
    return({success: false, message: "NOT IMPLEMENTED"});
})
// update a vendor purchase order
rpcServer.addMethod('vendor_update_purchase', ([num]) => {
    return({success: false, message: "NOT IMPLEMENTED"});
})


rpcServer.addMethod('createAccount', async ([name,type]) => {
    try {
        const status = await createAccount(name,type);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }
})
rpcServer.addMethod('getUsersByType', async ([userType]) => {
    try {
        const users = await getUsersByType(userType);
        return({success: true, users: users});
    } catch(err) {
        return({success: false, error: err.message});
    }
});
rpcServer.addMethod('addCredit', async([account,date,description,amount,company_id,office_id]) => {
    try {
        const status = await addCredit(account,date,description,amount,company_id,office_id);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }
});
rpcServer.addMethod('addDebit', async ([account,date,description,amount,company_id,office_id]) => {
    try {
        const status = await addDebit(account,date,description,amount,company_id,office_id);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }
});
/**
 * Get Transactions
 * 
 * returns
 * {
 *     "jsonrpc": "2.0",
 *     "id": 2,
 *     "result": {
 *         "success": true,
 *         "transactions": [
 *             {
 *                 "id": 10370,
 *                 "company_id": 0,
 *                 "office_id": 0,
 *                 "account_code": "103",
 *                 "account_name": "Cash",
 *                 "txdate": "2023-12-14",
 *                 "note": "Buttery Croissant Roll",
 *                 "ref": 10377,
 *                 "debit": 0,
 *                 "credit": 5.67,
 *                 "balance": 5.67
 *             }
 *         ]
 *     }
 * }
 */
rpcServer.addMethod('getTransactions', async ([account, type, begin_date, end_date]) => {
    try {
        const transactions = await getTransactions(account, type, begin_date, end_date);
        return({success: true, transactions: transactions});
    } catch(err) {
        return({success: false, error: err.message});
    }
});
rpcServer.addMethod('addTransaction', async([name,type,date,description,debit,credit,company_id,office_id]) => {
    try {
        const status = await addTransactionSync(name,type,date,description,debit,credit,company_id,office_id);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }
});
rpcServer.addMethod('editTransaction', async ([id,type,account,date,description,debit,credit]) => {
    try {
        const status = await editTransaction(id,type,account,date,description,debit,credit);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('addJournalTransaction', async ([account,date,reference,debit,credit,company_id,office_id]) => {
    try {
        const status = await addJournalTransaction(account,date,reference,debit,credit,company_id,office_id);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('editJournalTransaction', async ([id,account,date,description,debit,credit]) => {
    try {
        const status = await editJournalTransaction(id,account,date,description,debit,credit);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('asset', async ([account,date,description,amount]) => {
    try {
        const status = await asset(account,date,description,amount);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }
});
rpcServer.addMethod('expense', async ([account,date,description,amount]) => {
    try {
        const status = await expense(account,date,description,amount);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('liability', async ([account,date,description,amount]) => {
    try {
        const status = await liability(account,date,description,amount);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('equity', async ([account,date,description,amount]) => {
    try {
        const status = await equity(account,date,description,amount);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('revenue', async ([account,date,description,amount]) => {
    try {
        const status = await revenue(account,date,description,amount);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('isJournalInbalance',async ([]) => {
    try {
        return ({success: true, inBalance: await isJournalInbalance()});
    } catch(err) {
        return({success: false, error: err.message});
    }
});
rpcServer.addMethod('investment', async ([date,description,amount,_equity]) => {
    try {
        const status = await investment(date,description,amount,_equity);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('encumber', async ([date,description,amount]) => {
    try {
        const status = await encumber(date,description,amount);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }            
});
rpcServer.addMethod('bankfee', async ([date,description,amount]) => {
    try {
        const status = await bankfee(date,description,amount);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }            
});
rpcServer.addMethod('loanPayment', async ([date,description,amount,interest]) => {
    try {
        const status = await loanPayment(date,description,amount,interest);
    } catch(err) {
        return({success: false, error: err.message});
    }
});
rpcServer.addMethod('payAssetsByCheck', async ([date,description,amount,account]) => {
    try {
        const status = await payAssetsByCheck(date,description,amount,account);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('payAssetsByCredit', async ([date,description,amount,account]) => {
    try {
        const status = await payAssetsByCredit(date,description,amount,account);
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('payExpenseByCheck', async ([date,description,amount,account]) => {    
    try {
        const status = await payExpenseByCheck(date,description,amount,account);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('payExpenseByCard', async ([date,description,amount,account]) => {    
    try {
        const status = await payExpenseByCard(date,description,amount,account);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('cardPayment', async ([date,description,amount]) => {    
    try {
        const status = await cardPayment(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('cashPayment', async ([date,description,amount]) => {    
    try {
        const status = await cashPayment(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('salesCash', async ([date,description,amount]) => {    
    try {
        const status = await salesCash(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('salesCard', async ([date,description,amount]) => {    
    try {
        const status = await salesCard(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('salesViaPaypal', async ([date,description,amount,fee,account]) => {    
    try {
        const status = await salesViaPaypal(date,description,amount,fee,account);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('accountsReceivablePayment', async ([date,description,amount]) => {    
    try {
        const status = await accountsReceivablePayment(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('distribution', async ([date,description,amount]) => {    
    try {
        const status = await distribution(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('cogs', async ([date,description,amount,cogs,purchase,inventory]) => {
    try {
        const status = await COGS(date,description,amount,cogs,purchase,inventory);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }                        
});
rpcServer.addMethod('unearnedRevenue', async ([date,description,amount]) => {    
    try {
        const status = await unearnedRevenue(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('badDebt', async ([date,description,amount]) => {    
    try {
        const status = await badDebt(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('accruedIncome', async ([date,description,amount]) => {    
    try {
        const status = await accruedIncome(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('accruedIncomePayment', async ([]) => {    
    try {
        const status = await accruedIncomePayment();
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('accruedExpense', async ([expenseAccount,payableAccount,date,description,amount]) => {    
    try {
        const status = await accruedExpense(expenseAccount,payableAccount,date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('dividendDeclared', async ([date,description,amount]) => {    
    try {
        const status = await dividendDeclared(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('dividendPaid', async ([date,description,amount]) => {    
    try {
        const status = await dividendPaid(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('securityDepositReceived', async ([date,description,amount]) => {    
    try {
        const status = await securityDepositReceived(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('securityDepositPaid', async ([date,description,amount]) => {    
    try {
        const status = await securityDepositPaid(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('deferredRevenue', async ([date,description,amount]) => {    
    try {
        const status = await deferredRevenue(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('recognizeDeferredRevenue', async ([date,description,amount]) => {    
    try {
        const status = await recognizeDeferredRevenue(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('deferredExpense', async ([assetAccount,date,description,amount]) => {    
    try {
        const status = await deferredExpense(assetAccount,date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('recognizeDeferredExpense', async ([assetAccount,expenseAccount,date,description,amount]) => {   
    try {
        const status = await recognizeDeferredExpense(assetAccount,expenseAccount,date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('prepaidSubscriptions', async ([date,description,amount]) => {    
    try {
        const status = await prepaidSubscriptions(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('recognizePrepaidSubscription', async ([date,description,amount]) => {    
    try {
        const status = await recognizePrepaidSubscription(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('paidInCapitalStock', async ([date,description,amount,shares,assetClass,parValue]) => {    
    try {
        const status = await paidInCapitalStock(date,description,amount,shares,assetClass,parValue);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('stockDividend', async ([date,description,amount,shares,assetClass,parValue]) => {    
    try {
        const status = await stockDividend(date,description,amount,shares,assetClass,parValue);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('cashDividendDeclared', async ([date,description,amount]) => {    
    try {
        const status = await cashDividendDeclared(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('cashDividendPayable', async ([date,description,amount]) => {    
    try {
        const status = await cashDividendPayable(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('stocksIssuedOtherThanCash', async ([date,description,amount,assetAccount,shares,assetClass,parValue]) => {    
    try {
        const status = await stocksIssuedOtherThanCash(date,description,amount,assetAccount,shares,assetClass,parValue);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('workingHours', async ([hoursPerWeek]) => {
    try {
        const status = await workingHours(hoursPerWeek);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }                    
});
rpcServer.addMethod('payrollPayable', async ([date,description,amount]) => {    
    try {
        const status = await payrollPayable(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('accruedInterest', async ([date,description,amount]) => {    
    try {
        const status = await accruedInterest(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('interestExpense', async ([date,description,amount]) => {    
    try {
        const status = await interestExpense(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('bondsIssuedWOAccruedInterest', async ([date,description,amount]) => {    
    try {
        const status = await bondsIssuedWOAccruedInterest(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('bondsIssuedWithAccruedInteres', async ([date,description,amount]) => {    
    try {
        const status = await bondsIssuedWithAccruedInteres(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('bondPremium', async ([date,description,amount,premium]) => {    
    try {
        const status = await bondPremium(date,description,amount,premium);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('bondPremiumInterestPayment', async ([date,description,amount,premium]) => {    
    try {
        const status = await bondPremiumInterestPayment(date,description,amount,premium);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('bondDiscount', async ([date,description,amount,discount]) => {    
    try {
        const status = await bondDiscount(date,description,amount,discount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('initializeEquity', async ([]) => {    
    try {
        const status = await initializeEquity();
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('commissionPayable', async ([date,description,amount]) => {    
    try {
        const status = await commissionPayable(date,description,amount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('commissionPaid', async ([date,description,amount,assetAccount]) => {    
    try {
        const status = await commissionPaid(date,description,amount,assetAccount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('allocateFundingAccount', async ([date,description,amount,assetAccount,equityAccount,expenseAccount]) => {    
    try {
        const status = await allocateFundingAccount(date,description,amount,assetAccount,equityAccount,expenseAccount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('spendFundingAccount', async ([date,description,amount,payableAccount,equityAccount,expenseAccount]) => {    
    try {
        const status = await spendFundingAccount(date,description,amount,payableAccount,equityAccount,expenseAccount);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('softwareLicense', async ([date,description,amount,fee,company_id,office_id]) => {
    try {
        const status = await softwareLicense(date,description,amount,fee,company_id,office_id);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }                
});
rpcServer.addMethod('exchangeCryptocurrencyToUSD', async ([date,description,amount,fee,gainLoss,account,company_id,office_id]) => {    
    try {
        const status = await exchangeCryptocurrencyToUSD(date,description,amount,fee,gainLoss,account,company_id,office_id);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('exchangeUSDToCryptocurrency', async ([date,description,amount,fee,account,company_id,office_id]) => {    
    try {
        const status = await exchangeUSDToCryptocurrency(date,description,amount,fee,account,company_id,office_id);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('googleAdsenseEarning', async ([date,description,amount,account,company_id,office_id]) => {    
    try {
        const status = await googleAdsenseEarning(date,description,amount,account,company_id,office_id);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('googleAdsensePayout', async ([date,description,amount,account,company_id,office_id]) => {    
    try {
        const status = await googleAdsensePayout(date,description,amount,account,company_id,office_id);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('googleAdsenseReceivePayout', async ([date,description,amount,account,company_id,office_id]) => {    
    try {
        const status = await googleAdsenseReceivePayout(date,description,amount,account,company_id,office_id);
    } catch(err) {
        return({success: false, error: err.message});
    }    
});
rpcServer.addMethod('addFundsToPostageDebitAccount', async ([date,description,amount,account,company_id,office_id]) => {
    try {
        const status = await addFundsToPostageDebitAccount(date,description,amount,account,company_id,office_id);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }            
});
rpcServer.addMethod('postageExpense', async ([date,description,amount,account,company_id,office_id]) => {
    try {
        const status = await postageExpense(date,description,amount,account,company_id,office_id);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});

// @pingleware/bestbooks-mailer
rpcServer.addMethod('mailer-start_smtp_server', async ([hostname,port]) => {
    try {
        const status = start_smtp_server(hostname,port);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('mailer-base64_encode', async ([contents]) => {
    try {
        const status = await base64_encode(contents);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('mailer-base64_decode', async ([contents]) => {
    try {
        const status = await base64_decode(contents);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('mailer-SendEMail', async ([sender,recipient,subject,message,smpt_port]) => {
    try {
        SendEMail(sender,recipient,subject,message,smpt_port,async(err,status) => {
            if (err) {
                return({success: false, error: err.message});
            }
            return({success: true, status: status});
        })
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('mailer-SaveToDatabase', async ([location,from,email,date,subject,html,envelop]) => {
    try {
        SaveToDatabase(location,from,email,date,subject,html,envelop,async (err,status) => {
            if (err) {
                return({success: false, error: err.message});
            }
            return({success: true, status: status});
        })
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('mailer-ReadFromDatabas', async ([email]) => {
    try {
        const status = await ReadFromDatabase(email,async (err,status) => {
            if (err) {
                return({success: false, error: err.message});
            }
            return({success: true, status: status});
        })
    } catch(err) {
        return({success: false, error: err.message});
    }        
});

// @pingleware/bestbooks-reports
rpcServer.addMethod('reporting-init', async ([]) => {
    try {
        const status = init();
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-copy', async ([source,destination]) => {
    try {
        const status = copy(source,destination);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-BalanceSheet', async ([start_date,end_date]) => {
    try {
        // Generate Excel report
       const workbook = new ExcelJS.Workbook();
       const worksheet = workbook.addWorksheet('Balance Sheet');
       worksheet.addRow(['Date', 'Amount', 'Description', 'Category', 'Type']);

       const balanceSheet = new BalanceSheet();

       const transactions = await balanceSheet.retrieveReportDataSync(start_date,end_date);

       transactions.forEach(transaction => {
           worksheet.addRow([
               transaction.date, 
               transaction.balance, 
               transaction.description, 
               transaction.name, 
               transaction.type
           ]);
       });

       var file = "";

       if (typeof start_date === "undefined" || typeof end_date === "undefined") {
           const now = new Date().getTime()
           file = `balance_sheet-${now}.xlsx`
       } else {
           file = `balance_sheet-${start_date}-${end_date}.xlsx`;
       }
       const balance_sheet_filename = path.join(os.homedir(),`.bestbooks/${file}`);


       await workbook.xlsx.writeFile(balance_sheet_filename);
       return({success: true, filename: balance_sheet_filename})    
   } catch(err) {
       return({success: false, message: err.message});
   }
});
rpcServer.addMethod('reporting-IncomeStatement', async ([start_date,end_date]) => {
    try {
        const incomeStatement = new IncomeStatement();

        const transactions = await incomeStatement.retrieveReportDataSync(start_date,end_date);

        let totalIncome = 0;
        let totalExpense = 0;

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Income Statement');
        worksheet.addRow(['Date', 'Description', 'Amount', 'Category', 'Type']);

        transactions.forEach(transaction => {
            if (transaction.type === "Expense") {
                totalExpense += Number(transaction.balance);
            } else {
                totalIncome += Number(transaction.balance);
            }
            worksheet.addRow([
                transaction.date, 
                transaction.description, 
                transaction.balance, 
                transaction.name, 
                transaction.type
            ]);
        })
        const netIncome = totalIncome - totalExpense;

        // Generate Excel report
        worksheet.addRow(['Description', 'Amount']);
        worksheet.addRow(['Total Income', totalIncome]);
        worksheet.addRow(['Total Expenses', totalExpenses]);
        worksheet.addRow(['Net Income', netIncome]);            

        var file = "";

        if (typeof start_date === "undefined" || typeof end_date === "undefined") {
            const now = new Date().getTime()
            file = `income_statement-${now}.xlsx`
        } else {
            file = `income_statement-${start_date}-${end_date}.xlsx`;
        }
        const income_statement_filename = path.join(os.homedir(),`.bestbooks/${file}`);


        await workbook.xlsx.writeFile(income_statement_filename);
        return({success: true, filename: income_statement_filename})    
    } catch(err) {
        return({success: false, message: err.message});
    }
});
rpcServer.addMethod('reporting-TrialBalance', async ([start_date,end_date]) => {
    try {
        const trialBalance = new TrialBalance();

        const transactions = await trialBalance.retrieveReportDataSync(start_date,end_date);

        // Generate Excel report
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Trial Balance');
        worksheet.addRow(['Category', 'Total Amount']);
        transactions.forEach(transaction => {
            worksheet.addRow([
                transaction.category, 
                transaction.total
            ]);
        });

        var file = "";

        if (typeof start_date === "undefined" || typeof end_date === "undefined") {
            const now = new Date().getTime()
            file = `trial_balance-${now}.xlsx`
        } else {
            file = `trial_balance-${start_date}-${end_date}.xlsx`;
        }
        const trial_balance_filename = path.join(os.homedir(),`.bestbooks/${file}`);


        await workbook.xlsx.writeFile(trial_balance_filename);
        return({success: true, filename: trial_balance_filename})    
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-NoteToFinancialStatements', async ([]) => {
    try {
        const status = await NoteToFinancialStatements();
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-StatementCashFlows', async ([start_date,end_date]) => {
    try {
        const statementCashFlows = new StatementCashFlows();
        const transactions = await statementCashFlows.retrieveReportDataSync(start_date,end_date);

        const totalOperating = transactions.operations_cashflow_total;
        const totalInvesting = transactions.investment_cashflow_total;
        const totalFinancing = transactions.financing_cashflow_total;

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Cash Flow Statement');
        worksheet.addRow(['Category', 'Amount']);
        worksheet.addRow(['Operating Activities', totalOperating]);
        worksheet.addRow(['Investing Activities', totalInvesting]);
        worksheet.addRow(['Financing Activities', totalFinancing]);

        var file = "";

        if (typeof start_date === "undefined" || typeof end_date === "undefined") {
            const now = new Date().getTime()
            file = `statement_cash_flows-${now}.xlsx`
        } else {
            file = `statement_cash_flows-${start_date}-${end_date}.xlsx`;
        }
        const statement_cash_flows_filename = path.join(os.homedir(),`.bestbooks/${file}`);

        await workbook.xlsx.writeFile(statement_cash_flows_filename);
        return({success: true, filename: statement_cash_flows_filename})    
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-StatementChangeInEquity', async ([start_date,end_date,beginning_equity]) => {
    try {
        const statementChangeInEquity = new StatementChangeInEquity();
        const transactions = await statementChangeInEquity.retrieveReportDataSync(start_date,end_date);
        const equityMovements = await statementChangeInEquity.retrieveEquityMovementDataSync(start_date,end_date);

        // Calculate beginning equity, net income, dividends, and other movements
        const beginningEquity = beginning_equity; // Example starting balance, can be dynamic
        const netIncome = transactions.income_total || 0;
        const dividends = transactions.dividend_total || 0;

        const totalContributions = equityMovements
        .filter(m => m.type === 'contribution')
        .reduce((sum, m) => sum + m.amount, 0);

        const totalWithdrawals = equityMovements
        .filter(m => m.type === 'withdrawal')
        .reduce((sum, m) => sum + m.amount, 0);

        const endingEquity = beginningEquity + totalContributions - totalWithdrawals + netIncome - dividends;        

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Changes in Equity');
        worksheet.addRow(['Description', 'Amount']);
        worksheet.addRow(['Beginning Equity', beginningEquity]);
        worksheet.addRow(['Net Income', netIncome]);
        worksheet.addRow(['Owner Contributions', totalContributions]);
        worksheet.addRow(['Owner Withdrawals', totalWithdrawals]);
        worksheet.addRow(['Dividends Paid', dividends]);
        worksheet.addRow(['Ending Equity', endingEquity]);

        return({success: true, status: transactions});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-RetainedEarnings', async ([start_date,end_date,beginning_retained_earnings]) => {
    try {
        const retainedEarnings = new RetainedEarnings();
        const transactions = await retainedEarnings.retrieveReportDataSync(start_date,end_date);

        const beginningRetainedEarnings = beginning_retained_earnings;
        const netIncome = transactions.net_income || 0;
        const dividends = transactions.net_dividend || 0;
        const totalRetainedEarnings = beginningRetainedEarnings + netIncome - dividends;


        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Retained Earnings');
        worksheet.addRow(['Description', 'Amount']);
        worksheet.addRow(['Beginning Retained Earnings', beginningRetainedEarnings]);
        worksheet.addRow(['Net Income', netIncome]);
        worksheet.addRow(['Dividends Paid', dividends]);
        worksheet.addRow(['Ending Retained Earnings', totalRetainedEarnings]);

        var file = "";

        if (typeof start_date === "undefined" || typeof end_date === "undefined") {
            const now = new Date().getTime()
            file = `retained_earnings-${now}.xlsx`
        } else {
            file = `retained_earnings-${start_date}-${end_date}.xlsx`;
        }
        const retained_earnings_filename = path.join(os.homedir(),`.bestbooks/${file}`);

        await workbook.xlsx.writeFile(retained_earnings_filename);
        return({success: true, filename: retained_earnings_filename})    
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-PurchaseOrder', async ([]) => {
    try {
        const status = await PurchaseOrder();
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-CustomerEstimate', async ([]) => {
    try {
        const status = await CustomerEstimate();
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-parseString', async ([contents]) => {
    try {
        const status = await parseString(contents,async (err,status) => {
            if (err) {
                return({success: false, error: err.message});
            }
            return({success: true, status: status});
        })
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-getReportFileName', async ([reportName]) => {
    try {
        const status = await getReportFileName(reportName);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-getReportRootFileName', async ([reportName]) => {
    try {
        const status = await getReportRootFileName(reportName);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-transform_xml_xslt', async ([xml_content,xslt_content]) => {
    try {
        const status = await transform_xml_xslt(xml_content,xslt_content);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-format', async ([reportName,formattedData]) => {
    try {
        const status = await format(reportName,formattedData);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('reporting-array2xml', async ([topLevel,obj]) => {
    try {
        const status = await array2xml(topLevel,obj);
        return({success: true, status: status});
    } catch(err) {
        return({success: false, error: err.message});
    }        
});
rpcServer.addMethod('receipt', async ([vendor,date,amount]) => {
    try {

    } catch(err) {
        return({success: false, error: err.message});
    }
})
rpcServer.addMethod('import', async ([json]) => {
    var params = JSON.parse(json);

    try {
        const { import_from_waveaccounting } = require('@pingleware/bestbooks-import');
        if (params.type == "waveaccounting") {
            params.mainWindow = mainWindow;
            params.channel = 'import_progress';
            import_from_waveaccounting(params,params.contents,function(data){
                resolve({
                    success: true,
                    data: data
                })
            })
        } else {
            reject({
                success: false,
                error: "Unknown import type"
            });
        }
    } catch(err) {
        return({success: false, error: err.message});
    }
})


async function start_server(host,port) {
    try {
        server = rest.listen(port, host, () => {
            console.log(host + " server running on port " + port);
        });      
    } catch(error) {
        console.error(error);
    }
}

async function stop_server() {
    await server.close();
}

if (argv.server) {
    start_server(argv.host,argv.port);

    // Hook into the exit event
    process.on('exit', () => {
        stop_server();
    });

    // Handle Ctrl+C (SIGINT) event
    process.on('SIGINT', () => {
        console.log('Ctrl+C pressed, exiting...');
        process.exit(0);
    });    
} else {
    module.exports = {
        rpcServer,
        start_server,
        stop_server
    }    
}

