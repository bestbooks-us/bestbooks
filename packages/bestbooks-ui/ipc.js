"use strict"

const {ipcMain} = require('electron');

const ipc = {
    mainWindow: null,
    client: null
};

// IPC communication between view and node
ipcMain.on('open_browser', function(evt, url){
    var start = (process.platform == 'darwin'? 'open': process.platform == 'win32'? 'start': 'xdg-open');
    require('child_process').exec(start + ' ' + url);
    //ipc.mainWindow.webContents.send('open_browser','success');
});

ipcMain.on('error', function(evt, data){
    ipc.mainWindow.webContents.send('error',data);
});

ipcMain.on('run_script', function(evt, fullPathname){
    require('child_process').exec(fullPathname);
    ipc.mainWindow.webContents.send('run_script','success');
})

ipcMain.on("add_company", async (evt, json) => {
    ipc.client.request("company.add", [json]).then((result) => {
        ipc.mainWindow.webContents.send("add_company", JSON.stringify(result));
    });
});

ipcMain.on("update_company", function(evt, json){
    ipc.client.request("company.update", [json]).then((results) => {
        ipc.mainWindow.webContents.send('update_company',JSON.stringify(results));
    });
})
ipcMain.on("get_companies",function(evt,params){
    ipc.client.request("company.all", []).then((result) => {
        ipc.mainWindow.webContents.send("get_companies",JSON.stringify(result.rows));
    });
})
ipcMain.on("get_customers",function(evt,company_id){
    ipc.client.request("customer.all", [params]).then((result) => {
        ipc.mainWindow.webContents.send("get_customers",JSON.stringify(result.rows))
    });
})
ipcMain.on("add_account", function(evt, json){
    ipc.client.request("chartofaccounts.add", [json]).then((result) => {
        ipc.mainWindow.webContents.send('add_account',JSON.stringify(result.lastID));
    })
});

ipcMain.on("get_accounts_by_company", function(evt, company_id){
    ipc.client.request("chartofaccounts.all",[company_id]).then((result) => {
        ipc.mainWindow.webContents.send("get_accounts_by_company",JSON.stringify(result.accounts));
    })
});

ipcMain.on("accounting_budget", function(evt,json){
    ipc.client.request("budget.names.update", [json]).then((result) => {
        ipc.mainWindow.webContents.send("accounting_budget",JSON.stringify(result));
    });   
});

ipcMain.on("accounting_balance",function(evt,json){
    ipc.client.request("budget.balances.update", [json]).then((result) => {
        ipc.mainWindow.webContents.send("accounting_balance",JSON.stringify(result));
    });   
});

ipcMain.on("account_balances", function(evt,id){
    ipc.client.request("budget.balances.retrieve", [id]).then((result) => {
       ipc.mainWindow.webContents.send('account_balances',JSON.stringify(result.data));
    });
});

ipcMain.on("account_budgets", function(evt,id){
    ipc.client.request("budget.names.retrieve", [id]).then((result) => {
       ipc.mainWindow.webContents.send('account_budgets',JSON.stringify(result.data));
    });
})

ipcMain.on("delete_account", function(evt, name){
    ipc.client.request("chartofaccounts.delete", [name]).then((result) => {
        ipc.mainWindow.webContents.send("delete_account",JSON.stringify(result.status));
    });
});

ipcMain.on("add_transaction", function(evt, json){
    ipc.client.request("ledger.transaction.add", [json]).then((result) => {
         ipc.mainWindow.webContents.send("add_transaction",JSON.stringify(result.status));
    });
});

ipcMain.on("get_transactions", function(evt, json){
    ipc.client.request("ledger.transactions.retrieve", [json]).then((result) => {
        ipc.mainWindow.webContents.send("get_transactions",JSON.stringify(result.data));
    });
});

ipcMain.on('delete_transaction', function(evt, id){
    ipc.client.request("ledger.transaction.delete", [id]).then((result) => {
       ipc.mainWindow.webContents.send('delete_transaction',JSON.stringify(result));
    });
});

ipcMain.on("add_journal_transaction", function(evt, json){
    ipc.client.request("journal.transaction.add", [json]).then((result) => {
        ipc.mainWindow.webContents.send('add_journal_transaction',JSON.stringify(result.data));
    });
});

ipcMain.on("get_journal_transactions", function(evt, company_id){
    ipc.client.request("journal.transaction.retrieve", [company_id]).then((result) => {
        ipc.mainWindow.webContents.send("get_journal_transactions",JSON.stringify(result.data));
    });
})

ipcMain.on('delete_journal_transaction', function(evt,id){
    ipc.client.request("journal.transaction.delete", [id]).then((result) => {
       ipc.mainWindow.webContents.send('delete_journal_transaction',JSON.stringify(result.status));
    });
});

ipcMain.on("report_balancesheet", function(evt, json){
    ipc.client.request("report.balancesheet", [json]).then((result) => {
        ipc.mainWindow.webContents.send("report_balancesheet",JSON.stringify(result.data)); 
    });
});
ipcMain.on("report_incomestatement", function(evt, json){
    ipc.client.request("report.incomestatement", [json]).then((result) => {
       ipc.mainWindow.webContents.send("report_incomestatement",JSON.stringify(result.data));    
    });
});
ipcMain.on("report_trialbalance", function(evt, json){
    ipc.client.request("report.trialbalance", [json]).then((result) => {
       ipc.mainWindow.webContents.send("report_trialbalance",JSON.stringify(result.data));
    });
});
ipcMain.on("import", function(evt, json){
    ipc.client.request("import").then((result) => {
        ipc.mainWindow.webContents.send('import',JSON.stringify(result.data));
    });
});

var _nonce = {
    nonce: "",
    expiration: 0
};

ipcMain.on("nonce",function(evt,params){
    const crypto = require('crypto');
    let nonce = crypto.randomBytes(16).toString('base64');
    let expiration = new Date(Date.now() + 5 * (60 * 60 * 1000) );
    _nonce.nonce = nonce;
    _nonce.expiration = expiration;
   ipc.mainWindow.webContents.send("nonce",nonce);
})

ipcMain.on("new_invoice_number",function(evt,params){
    ipc.client.request("invoice.number.new", [params]).then((result) => {
       ipc.mainWindow.webContents.send("new_invoice_number",result.invoice_num);
    });
})
ipcMain.on("get_purchaseorders",function(evt,params){
    ipc.client.request("purchaseorder.all", [params]).then((result) => {
       ipc.mainWindow.webContents.send("get_purchaseorders",result.rows);
    });
})
ipcMain.on("transform_purchaseorder",function(evt,xml){
    ipc.client.request("purchaseorder.transform", [xml]).then((result) => {
           ipc.mainWindow.webContents.send("transform_purchaseorder",result.html);
    });
})
ipcMain.on("new_purchaseorder_number",function(evt,params){
    ipc.client.request("purchaseorder.number.new", [params]).then((result) => {
       ipc.mainWindow.webContents.send("new_purchaseorder_number",result.purchaseorder_num);
    });
})
ipcMain.on("insert_sql",function(evt,sql){
    ipc.client.request("sql.insert", [sql]).then((results) => {
       ipc.mainWindow.webContents.send("insert_sql",JSON.stringify(results.data));
    });
})
ipcMain.on("query_sql", async (evt, sql) => {
  try {
    const result = await ipc.client.request("sql.query", [sql]);
    evt.reply("query_sql_result", result.rows);
  } catch (err) {
    evt.reply("query_sql_result", { error: err.message });
  }
});
ipcMain.on("add_salestax_jurisdiction",function(evt,sql){
    ipc.client.request("salestax.jurisdictions.add", [sql]).then((result) => {
        ipc.mainWindow.webContents.send("add_salestax_jurisdiction",JSON.stringify(result.rows));
    });
})
ipcMain.on("add_payment_term",function(event,sql){
    ipc.client.request("payment_terms.add", [sql]).then((result) => {
       ipc.mainWindow.webContents.send("add_payment_term",JSON.stringify(result.rows));
    });
})
ipcMain.on("add_resale_product",function(event,sql){
    ipc.client.request("products.resale.add", [sql]).then((result) => {
       ipc.mainWindow.webContents.send("add_resale_product",JSON.stringify(result.status));
    });
})
ipcMain.on("add_resale_service",function(event,sql){
    ipc.client.request("services.resale.add", [sql]).then((result) => {
        ipc.mainWindow.webContents.send("add_resale_service",JSON.stringify(result.status));
    });
})
ipcMain.on("save_estimate",function(event,params){
    ipc.client.request("estimate.save", [params]).then((results) => {
       ipc.mainWindow.webContents.send("save_estimate",JSON.stringify(results.status));
    });
})
ipcMain.on("get_estimates",function(evt,sql){
    ipc.client.request("estimate.all", []).then((results) => {
        ipc.mainWindow.webContents.send("get_estimates",JSON.stringify(results.data));
    });
})
ipcMain.on("send_estimate",function(evt,params){
    ipc.client.request("estimate.send", [params]).then((results) => {
        ipc.mainWindow.webContents.send("send_estimate",JSON.stringify(results));
    });
})

module.exports = ipc;