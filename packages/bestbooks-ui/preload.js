const {contextBridge, ipcRenderer} = require("electron");

let validChannels = [
  "error","open_browser","add_company","update_company","get_companies","add_account","get_accounts_by_company",
  "get_transactions","delete_transaction",
  "get_journal_transactions","delete_journal_transaction",
  "report_balancesheet","report_incomestatement","report_trialbalance",
  "accounting_budget","accounting_balance","delete_account","account_balances","account_budgets",
  "import","export","import_progress",
  "chartofaccount","delete_chartofaccount","add_transaction","edit_transaction","add_journal_transaction","edit_journal_transaction",
  "nonce", "new_invoice_number","new_purchaseorder_number","insert_sql","query_sql","add_salestax_jurisdiction","add_payment_term",
  "add_resale_product","add_resale_service","save_estimate",
  "get_estimates","send_estimate","get_customers",
  "get_purchaseorders","transform_purchaseorder"
];

contextBridge.exposeInMainWorld("api", {
  send: (channel, data) => {
    try {
      if (validChannels.includes(channel)) {
        ipcRenderer.send(channel, data);
      }  
    } catch(error) {
    }
  },
  receive: (channel, func) => {
    try {
      if (validChannels.includes(channel)) {
        ipcRenderer.on(channel, function(event, args) {
          func(channel, event, args)
        });
      }
    } catch(error) {
    }
  },
  querySQL: (sql) => {
    return new Promise((resolve) => {
      ipcRenderer.once("query_sql_result", (event, result) => {
        console.log(result)
        resolve(result);
      });
      console.log(sql)
      ipcRenderer.send("query_sql", sql);
    });
  }
});

var pjson = require('./package.json');
localStorage.setItem('version', pjson.version);
