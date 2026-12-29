/* Module registry, part 1 of 2: modules 1 to 14.
   Each module tells the generic CRUD engine (js/crud.js) how to draw its
   list, its form and its detail view. Adding a module here is enough. */
window.MODS=window.MODS||{};
const M=window.MODS;

M.accounts={key:'accounts',title:'Chart of accounts',singular:'account',group:'Accounting',
  sub:'The list of ledgers every amount is booked against.',
  columns:[{k:'code',label:'Code'},{k:'name',label:'Account name'},{k:'type',label:'Type',type:'badge'},{k:'opening_balance',label:'Opening balance',type:'money'}],
  fields:[
    {k:'code',label:'Account code',req:1},
    {k:'name',label:'Account name',req:1},
    {k:'type',label:'Account type',type:'select',opts:['Asset','Liability','Equity','Income','Expense'],req:1},
    {k:'opening_balance',label:'Opening balance (PKR)',type:'money'},
    {k:'description',label:'Description',type:'textarea',full:1}],
  search:['code','name','type'],filters:[{k:'type',label:'Type',opts:'auto'}],sort:'code'};

M.customers={key:'customers',title:'Customers',singular:'customer',group:'Sales',
  sub:'People and companies that buy from you.',
  columns:[{k:'name',label:'Name'},{k:'email',label:'Email'},{k:'phone',label:'Phone'},{k:'city',label:'City'}],
  fields:[
    {k:'name',label:'Customer name',req:1},
    {k:'email',label:'Email',type:'email'},
    {k:'phone',label:'Phone'},
    {k:'city',label:'City'},
    {k:'address',label:'Address',full:1},
    {k:'tax_no',label:'NTN / tax number'}],
  search:['name','email','phone','city'],filters:[{k:'city',label:'City',opts:'auto'}],sort:'name'};

M.suppliers={key:'suppliers',title:'Suppliers',singular:'supplier',group:'Purchases',
  sub:'Vendors you buy goods and services from.',
  columns:[{k:'name',label:'Name'},{k:'email',label:'Email'},{k:'phone',label:'Phone'},{k:'city',label:'City'}],
  fields:[
    {k:'name',label:'Supplier name',req:1},
    {k:'email',label:'Email',type:'email'},
    {k:'phone',label:'Phone'},
    {k:'city',label:'City'},
    {k:'address',label:'Address',full:1},
    {k:'tax_no',label:'NTN / tax number'}],
  search:['name','email','phone','city'],filters:[{k:'city',label:'City',opts:'auto'}],sort:'name'};

M.items={key:'items',title:'Items and services',singular:'item',group:'Sales',
  sub:'What you sell: products at prices, and services at rates.',
  columns:[{k:'name',label:'Name'},{k:'type',label:'Type',type:'badge'},{k:'price',label:'Price',type:'money'},{k:'tax_percent',label:'Tax %',type:'num'}],
  fields:[
    {k:'name',label:'Item name',req:1},
    {k:'type',label:'Type',type:'select',opts:['Product','Service'],req:1},
    {k:'price',label:'Sale price (PKR)',type:'money',req:1},
    {k:'tax_percent',label:'Tax %',type:'number',min:0},
    {k:'description',label:'Description',type:'textarea',full:1}],
  search:['name','type'],filters:[{k:'type',label:'Type',opts:'auto'}],sort:'name'};

M.quotations={key:'quotations',title:'Quotations',singular:'quotation',group:'Sales',prefix:'QTN',
  sub:'Price estimates sent to customers before a sale.',
  columns:[{k:'number',label:'Number'},{k:'customer',label:'Customer',ref:'customers'},{k:'date',label:'Date',type:'date'},{k:'valid_until',label:'Valid until',type:'date'},{k:'subtotal',label:'Amount',type:'money'},{k:'tax',label:'Tax',type:'money'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'customer',label:'Customer',type:'select',ref:'customers',req:1},
    {k:'date',label:'Quotation date',type:'date',req:1},
    {k:'valid_until',label:'Valid until',type:'date'},
    {k:'subtotal',label:'Amount before tax (PKR)',type:'money',req:1},
    {k:'tax',label:'Tax (PKR)',type:'money'},
    {k:'status',label:'Status',type:'select',opts:['Draft','Sent','Accepted','Rejected','Expired'],req:1},
    {k:'notes',label:'Notes',type:'textarea',full:1}],
  search:['number','notes'],filters:[{k:'status',label:'Status',opts:'auto'}],sort:'date',sortDir:'desc',
  compute:r=>({total:Number(r.subtotal||0)+Number(r.tax||0)})};

M.invoices={key:'invoices',title:'Invoices',singular:'invoice',group:'Sales',prefix:'INV',protected:true,
  sub:'Sales invoices issued to customers. Cancelled, never erased.',
  columns:[{k:'number',label:'Number'},{k:'customer',label:'Customer',ref:'customers'},{k:'date',label:'Date',type:'date'},{k:'due_date',label:'Due date',type:'date'},{k:'total',label:'Total',type:'money'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'customer',label:'Customer',type:'select',ref:'customers',req:1},
    {k:'date',label:'Invoice date',type:'date',req:1},
    {k:'due_date',label:'Due date',type:'date'},
    {k:'subtotal',label:'Amount before tax (PKR)',type:'money',req:1},
    {k:'tax',label:'Tax (PKR)',type:'money'},
    {k:'status',label:'Status',type:'select',opts:['Draft','Sent','Partially Paid','Paid','Cancelled'],req:1},
    {k:'notes',label:'Notes',type:'textarea',full:1}],
  search:['number','notes'],filters:[{k:'status',label:'Status',opts:'auto'}],sort:'date',sortDir:'desc',
  compute:r=>({total:Number(r.subtotal||0)+Number(r.tax||0)})};

M.recurring={key:'recurring',title:'Recurring invoices',singular:'recurring invoice',group:'Sales',
  sub:'Invoices that repeat on a schedule, such as monthly supply.',
  columns:[{k:'name',label:'Name'},{k:'customer',label:'Customer',ref:'customers'},{k:'amount',label:'Amount',type:'money'},{k:'frequency',label:'Frequency',type:'badge'},{k:'next_date',label:'Next date',type:'date'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'name',label:'Schedule name',req:1},
    {k:'customer',label:'Customer',type:'select',ref:'customers',req:1},
    {k:'amount',label:'Amount per cycle (PKR)',type:'money',req:1},
    {k:'frequency',label:'Frequency',type:'select',opts:['Weekly','Monthly','Quarterly','Yearly'],req:1},
    {k:'next_date',label:'Next invoice date',type:'date',req:1},
    {k:'status',label:'Status',type:'select',opts:['Active','Paused'],req:1}],
  search:['name'],filters:[{k:'status',label:'Status',opts:'auto'},{k:'frequency',label:'Frequency',opts:'auto'}],sort:'next_date'};

M.credit_notes={key:'credit_notes',title:'Credit notes',singular:'credit note',group:'Sales',prefix:'CN',protected:true,
  sub:'Reductions against invoices for returns or corrections. Reversed, never erased.',
  columns:[{k:'number',label:'Number'},{k:'customer',label:'Customer',ref:'customers'},{k:'invoice_no',label:'Against invoice'},{k:'date',label:'Date',type:'date'},{k:'amount',label:'Amount',type:'money'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'customer',label:'Customer',type:'select',ref:'customers',req:1},
    {k:'invoice_no',label:'Against invoice number'},
    {k:'date',label:'Date',type:'date',req:1},
    {k:'amount',label:'Credit amount (PKR)',type:'money',req:1},
    {k:'reason',label:'Reason',type:'textarea',full:1,req:1},
    {k:'status',label:'Status',type:'select',opts:['Issued','Cancelled','Reversed'],req:1}],
  search:['number','invoice_no','reason'],filters:[{k:'status',label:'Status',opts:'auto'}],sort:'date',sortDir:'desc'};

M.bills={key:'bills',title:'Bills',singular:'bill',group:'Purchases',prefix:'BILL',protected:true,
  sub:'Purchase bills received from suppliers. Cancelled, never erased.',
  columns:[{k:'number',label:'Number'},{k:'supplier',label:'Supplier',ref:'suppliers'},{k:'date',label:'Date',type:'date'},{k:'due_date',label:'Due date',type:'date'},{k:'amount',label:'Amount',type:'money'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'supplier',label:'Supplier',type:'select',ref:'suppliers',req:1},
    {k:'date',label:'Bill date',type:'date',req:1},
    {k:'due_date',label:'Due date',type:'date'},
    {k:'amount',label:'Amount (PKR)',type:'money',req:1},
    {k:'status',label:'Status',type:'select',opts:['Unpaid','Partially Paid','Paid','Cancelled'],req:1},
    {k:'notes',label:'Notes',type:'textarea',full:1}],
  search:['number','notes'],filters:[{k:'status',label:'Status',opts:'auto'}],sort:'date',sortDir:'desc'};

M.receipts={key:'receipts',title:'Receipts',singular:'receipt',group:'Sales',prefix:'RCP',protected:true,
  sub:'Money received from customers. Cancelled, never erased.',
  columns:[{k:'number',label:'Number'},{k:'customer',label:'Customer',ref:'customers'},{k:'invoice_no',label:'Against invoice'},{k:'date',label:'Date',type:'date'},{k:'amount',label:'Amount',type:'money'},{k:'method',label:'Method'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'customer',label:'Customer',type:'select',ref:'customers',req:1},
    {k:'invoice_no',label:'Against invoice number'},
    {k:'date',label:'Date',type:'date',req:1},
    {k:'amount',label:'Amount received (PKR)',type:'money',req:1},
    {k:'method',label:'Method',type:'select',opts:['Cash','Bank Transfer','Cheque','Card'],req:1},
    {k:'status',label:'Status',type:'select',opts:['Cleared','Pending','Cancelled'],req:1}],
  search:['number','invoice_no'],filters:[{k:'status',label:'Status',opts:'auto'},{k:'method',label:'Method',opts:'auto'}],sort:'date',sortDir:'desc'};

M.payments={key:'payments',title:'Payments',singular:'payment',group:'Purchases',prefix:'PAY',protected:true,
  sub:'Money paid to suppliers. Reversed, never erased.',
  columns:[{k:'number',label:'Number'},{k:'supplier',label:'Supplier',ref:'suppliers'},{k:'bill_no',label:'Against bill'},{k:'date',label:'Date',type:'date'},{k:'amount',label:'Amount',type:'money'},{k:'method',label:'Method'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'supplier',label:'Supplier',type:'select',ref:'suppliers',req:1},
    {k:'bill_no',label:'Against bill number'},
    {k:'date',label:'Date',type:'date',req:1},
    {k:'amount',label:'Amount paid (PKR)',type:'money',req:1},
    {k:'method',label:'Method',type:'select',opts:['Cash','Bank Transfer','Cheque','Card'],req:1},
    {k:'status',label:'Status',type:'select',opts:['Completed','Pending','Cancelled','Reversed'],req:1}],
  search:['number','bill_no'],filters:[{k:'status',label:'Status',opts:'auto'},{k:'method',label:'Method',opts:'auto'}],sort:'date',sortDir:'desc'};

M.expenses={key:'expenses',title:'Expenses',singular:'expense',group:'Purchases',protected:true,
  sub:'Day-to-day costs of running the business. Cancelled, never erased.',
  columns:[{k:'date',label:'Date',type:'date'},{k:'category',label:'Category',type:'badge'},{k:'description',label:'Description'},{k:'amount',label:'Amount',type:'money'},{k:'paid_from',label:'Paid from',ref:'accounts'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'date',label:'Date',type:'date',req:1},
    {k:'category',label:'Category',type:'select',opts:['Rent','Salaries','Utilities','Travel','Office','Transport','Other'],req:1},
    {k:'description',label:'Description',req:1},
    {k:'amount',label:'Amount (PKR)',type:'money',req:1},
    {k:'paid_from',label:'Paid from account',type:'select',ref:'accounts'},
    {k:'status',label:'Status',type:'select',opts:['Recorded','Cancelled'],req:1}],
  search:['description','category'],filters:[{k:'category',label:'Category',opts:'auto'},{k:'status',label:'Status',opts:'auto'}],sort:'date',sortDir:'desc'};

M.bank_accounts={key:'bank_accounts',title:'Bank accounts',singular:'bank account',group:'Accounting',
  sub:'Bank, cash and wallet accounts used to receive and pay money.',
  columns:[{k:'name',label:'Name'},{k:'bank',label:'Bank'},{k:'account_no',label:'Account number'},{k:'type',label:'Type',type:'badge'},{k:'opening_balance',label:'Opening balance',type:'money'}],
  fields:[
    {k:'name',label:'Account name',req:1},
    {k:'bank',label:'Bank name',req:1},
    {k:'account_no',label:'Account number'},
    {k:'type',label:'Type',type:'select',opts:['Current','Savings','Cash','Wallet'],req:1},
    {k:'opening_balance',label:'Opening balance (PKR)',type:'money'}],
  search:['name','bank','account_no'],filters:[{k:'type',label:'Type',opts:'auto'}],sort:'name'};

M.bank_reconciliation={key:'bank_reconciliation',title:'Bank reconciliation',singular:'reconciliation',group:'Accounting',
  sub:'Matching your book balance with the bank statement, month by month.',
  columns:[{k:'bank_account',label:'Bank account',ref:'bank_accounts'},{k:'statement_date',label:'Statement date',type:'date'},{k:'statement_balance',label:'Statement balance',type:'money'},{k:'book_balance',label:'Book balance',type:'money'},{k:'difference',label:'Difference',type:'money'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'bank_account',label:'Bank account',type:'select',ref:'bank_accounts',req:1},
    {k:'statement_date',label:'Statement date',type:'date',req:1},
    {k:'statement_balance',label:'Statement balance (PKR)',type:'money',req:1},
    {k:'book_balance',label:'Book balance (PKR)',type:'money',req:1},
    {k:'status',label:'Status',type:'select',opts:['Pending','Reconciled'],req:1},
    {k:'notes',label:'Notes on unmatched items',type:'textarea',full:1}],
  search:['notes'],filters:[{k:'status',label:'Status',opts:'auto'}],sort:'statement_date',sortDir:'desc',
  compute:r=>({difference:Number(r.statement_balance||0)-Number(r.book_balance||0)})};