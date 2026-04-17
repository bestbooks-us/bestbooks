async function loadInitialData() {
  let rows;

  await window.api.querySQL(`CREATE TABLE IF NOT EXIST company_metadata (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL UNIQUE,
    address1 TEXT,
    address2 TEXT,
    city TEXT,
    state TEXT,
    zipcode TEXT,
    contact TEXT,
    email TEXT,
    phone TEXT,
    fax TEXT,
    website TEXT,
    FOREIGN KEY (company_id) REFERENCES company(id)
)`);

  rows = await window.api.querySQL(`
    SELECT c.*,m.address1,m.address2,m.city,m.state,m.zipcode,m.contact,m.email,m.phone,m.fax,m.website
    FROM company c LEFT JOIN company_metadata m ON m.company_id = c.id;
  `);
  localStorage.setItem('companies', JSON.stringify(rows));

  rows = await window.api.querySQL("SELECT * FROM sales_tax");
  localStorage.setItem('salestax_jurisdictions', JSON.stringify(rows));

  rows = await window.api.querySQL("SELECT * FROM payment_terms");
  localStorage.setItem('payment_terms', JSON.stringify(rows));

  rows = await window.api.querySQL("SELECT * FROM inventory WHERE type='product.resale' ORDER BY description ASC");
  localStorage.setItem('resale_products', JSON.stringify(rows));

  rows = await window.api.querySQL("SELECT * FROM inventory WHERE type='service.resale' ORDER BY description ASC");
  localStorage.setItem('resale_services', JSON.stringify(rows));
}

loadInitialData();
