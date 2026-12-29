/* Module registry, part 2 of 2: modules 15 to 28. */
window.MODS=window.MODS||{};
const M=window.MODS;

M.journal_entries={key:'journal_entries',title:'Journal entries',singular:'journal entry',group:'Accounting',prefix:'JE',protected:true,
  sub:'Debits and credits. Every entry debits one account and credits another by the same amount, so total debit always equals total credit.',
  columns:[{k:'number',label:'Number'},{k:'date',label:'Date',type:'date'},{k:'description',label:'Description'},{k:'debit_account',label:'Debit',ref:'accounts'},{k:'credit_account',label:'Credit',ref:'accounts'},{k:'amount',label:'Amount',type:'money'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'date',label:'Date',type:'date',req:1},
    {k:'description',label:'Description',req:1,full:1},
    {k:'debit_account',label:'Debit account',type:'select',ref:'accounts',req:1},
    {k:'credit_account',label:'Credit account',type:'select',ref:'accounts',req:1},
    {k:'amount',label:'Amount (PKR)',type:'money',req:1},
    {k:'status',label:'Status',type:'select',opts:['Posted','Reversed'],req:1}],
  search:['number','description'],filters:[{k:'status',label:'Status',opts:'auto'}],sort:'date',sortDir:'desc',
  validate(r,errs){
    if(r.debit_account&&r.debit_account===r.credit_account)errs.debit_account='Debit and credit must be two different accounts.';
    if(!(Number(r.amount)>0))errs.amount='Amount must be greater than zero.';
  }};

M.tax_rates={key:'tax_rates',title:'Tax rates',singular:'tax rate',group:'Accounting',
  sub:'Sales tax percentages applied to items and invoices.',
  columns:[{k:'name',label:'Name'},{k:'rate',label:'Rate %',type:'num'},{k:'applies_to',label:'Applies to',type:'badge'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'name',label:'Tax name',req:1},
    {k:'rate',label:'Rate %',type:'number',min:0,req:1},
    {k:'applies_to',label:'Applies to',type:'select',opts:['Sales','Purchases','Both'],req:1},
    {k:'status',label:'Status',type:'select',opts:['Active','Inactive'],req:1}],
  search:['name'],filters:[{k:'applies_to',label:'Applies to',opts:'auto'},{k:'status',label:'Status',opts:'auto'}],sort:'name'};

M.budgets={key:'budgets',title:'Budgets',singular:'budget',group:'Accounting',
  sub:'Planned amounts per account per month, compared with actuals.',
  columns:[{k:'account',label:'Account',ref:'accounts'},{k:'period',label:'Period'},{k:'planned_amount',label:'Planned',type:'money'},{k:'actual_amount',label:'Actual',type:'money'}],
  fields:[
    {k:'account',label:'Account',type:'select',ref:'accounts',req:1},
    {k:'period',label:'Period (YYYY-MM)',req:1,hint:'For example 2025-03'},
    {k:'planned_amount',label:'Planned amount (PKR)',type:'money',req:1},
    {k:'actual_amount',label:'Actual amount (PKR)',type:'money'},
    {k:'notes',label:'Notes',type:'textarea',full:1}],
  search:['period','notes'],filters:[{k:'period',label:'Period',opts:'auto'}],sort:'period',sortDir:'desc'};

M.fixed_assets={key:'fixed_assets',title:'Fixed assets',singular:'fixed asset',group:'Accounting',
  sub:'Long-lived assets such as machines and vehicles, with depreciation life.',
  columns:[{k:'name',label:'Name'},{k:'category',label:'Category'},{k:'purchase_date',label:'Purchased',type:'date'},{k:'cost',label:'Cost',type:'money'},{k:'life_years',label:'Life (years)',type:'num'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'name',label:'Asset name',req:1},
    {k:'category',label:'Category',type:'select',opts:['Machinery','IT equipment','Vehicles','Furniture','Building','Other'],req:1},
    {k:'purchase_date',label:'Purchase date',type:'date',req:1},
    {k:'cost',label:'Cost (PKR)',type:'money',req:1},
    {k:'salvage_value',label:'Salvage value (PKR)',type:'money'},
    {k:'life_years',label:'Useful life (years)',type:'number',min:1,req:1},
    {k:'method',label:'Depreciation method',type:'select',opts:['Straight line','Reducing balance'],req:1},
    {k:'status',label:'Status',type:'select',opts:['In Use','Sold','Written Off'],req:1}],
  search:['name','category'],filters:[{k:'category',label:'Category',opts:'auto'},{k:'status',label:'Status',opts:'auto'}],sort:'name'};

M.users={key:'users',title:'Users and roles',singular:'user',group:'Administration',
  sub:'People who can open this company workspace, and what they may do.',
  columns:[{k:'name',label:'Name'},{k:'email',label:'Email'},{k:'role',label:'Role',type:'badge'},{k:'branch',label:'Branch',ref:'branches'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'name',label:'Full name',req:1},
    {k:'email',label:'Email',type:'email',req:1},
    {k:'role',label:'Role',type:'select',opts:['Owner','Accountant','Viewer'],req:1},
    {k:'branch',label:'Branch',type:'select',ref:'branches'},
    {k:'status',label:'Status',type:'select',opts:['Active','Disabled'],req:1}],
  search:['name','email','role'],filters:[{k:'role',label:'Role',opts:'auto'},{k:'status',label:'Status',opts:'auto'}],sort:'name'};

M.branches={key:'branches',title:'Branches',singular:'branch',group:'Administration',
  sub:'Offices, factories or shops of the company.',
  columns:[{k:'name',label:'Name'},{k:'city',label:'City'},{k:'phone',label:'Phone'},{k:'manager',label:'Manager'}],
  fields:[
    {k:'name',label:'Branch name',req:1},
    {k:'city',label:'City',req:1},
    {k:'address',label:'Address',full:1},
    {k:'phone',label:'Phone'},
    {k:'manager',label:'Manager name'}],
  search:['name','city','manager'],filters:[{k:'city',label:'City',opts:'auto'}],sort:'name'};

M.settings={key:'settings',title:'Settings',singular:'setting',group:'Administration',
  sub:'Company-wide values such as name, currency and invoice terms.',
  columns:[{k:'key',label:'Key'},{k:'value',label:'Value'},{k:'notes',label:'Notes'}],
  fields:[
    {k:'key',label:'Setting key',req:1,hint:'For example company_name'},
    {k:'value',label:'Value',req:1},
    {k:'notes',label:'Notes',type:'textarea',full:1}],
  search:['key','value'],filters:[],sort:'key'};

M.notifications={key:'notifications',title:'Notifications',singular:'notification',group:'Administration',
  sub:'Reminders produced by the system, which you can mark as read.',
  columns:[{k:'title',label:'Title'},{k:'date',label:'Date',type:'date'},{k:'related_module',label:'Related module'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'title',label:'Title',req:1},
    {k:'message',label:'Message',type:'textarea',full:1,req:1},
    {k:'date',label:'Date',type:'date',req:1},
    {k:'related_module',label:'Related module'},
    {k:'status',label:'Status',type:'select',opts:['Unread','Read'],req:1}],
  search:['title','message'],filters:[{k:'status',label:'Status',opts:'auto'}],sort:'date',sortDir:'desc'};

M.audit_log={key:'audit_log',title:'Audit log',singular:'entry',group:'Administration',readonly:true,
  sub:'Written automatically on every change. Entries cannot be created, edited or erased.',
  columns:[{k:'date',label:'When'},{k:'user',label:'User'},{k:'action',label:'Action',type:'badge'},{k:'module',label:'Module'},{k:'record',label:'Record'},{k:'reason',label:'Reason'}],
  fields:[],search:['user','action','module','record','reason'],
  filters:[{k:'action',label:'Action',opts:'auto'},{k:'module',label:'Module',opts:'auto'}],
  sort:'date',sortDir:'desc'};

M.contact_messages={key:'contact_messages',title:'Contact messages',singular:'message',group:'Administration',
  sub:'Enquiries sent from the public Contact Us page.',
  columns:[{k:'name',label:'From'},{k:'email',label:'Email'},{k:'subject',label:'Subject'},{k:'date',label:'Date',type:'date'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'name',label:'Sender name',req:1},
    {k:'email',label:'Email',type:'email',req:1},
    {k:'subject',label:'Subject',req:1},
    {k:'message',label:'Message',type:'textarea',full:1,req:1},
    {k:'date',label:'Date',type:'date',req:1},
    {k:'status',label:'Status',type:'select',opts:['New','Read','Replied'],req:1}],
  search:['name','email','subject','message'],filters:[{k:'status',label:'Status',opts:'auto'}],sort:'date',sortDir:'desc'};

/* Super-admin modules (live in the admin panel, not the company sidebar) */
M.tenants={key:'tenants',title:'Tenants',singular:'tenant',group:'Platform',
  sub:'Companies subscribed to LedgerLine.',
  columns:[{k:'name',label:'Company'},{k:'owner_email',label:'Owner email'},{k:'plan',label:'Plan',ref:'plans'},{k:'status',label:'Status',type:'badge'},{k:'created_on',label:'Joined',type:'date'}],
  fields:[
    {k:'name',label:'Company name',req:1},
    {k:'owner_email',label:'Owner email',type:'email',req:1},
    {k:'plan',label:'Plan',type:'select',ref:'plans',req:1},
    {k:'status',label:'Status',type:'select',opts:['Trial','Active','Suspended'],req:1},
    {k:'created_on',label:'Joined on',type:'date',req:1}],
  search:['name','owner_email'],filters:[{k:'status',label:'Status',opts:'auto'},{k:'plan',label:'Plan',ref:'plans'}],sort:'name'};

M.plans={key:'plans',title:'Plans',singular:'plan',group:'Platform',
  sub:'Subscription packages offered to tenants.',
  columns:[{k:'name',label:'Plan'},{k:'price',label:'Price / month',type:'money'},{k:'billing',label:'Billing'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'name',label:'Plan name',req:1},
    {k:'price',label:'Price per month (PKR)',type:'money',req:1},
    {k:'billing',label:'Billing cycle',type:'select',opts:['Monthly','Yearly'],req:1},
    {k:'features',label:'What is included',type:'textarea',full:1,req:1},
    {k:'status',label:'Status',type:'select',opts:['Active','Retired'],req:1}],
  search:['name'],filters:[{k:'status',label:'Status',opts:'auto'}],sort:'price'};

M.subscriptions={key:'subscriptions',title:'Subscriptions',singular:'subscription',group:'Platform',
  sub:'Which tenant is on which plan, and until when.',
  columns:[{k:'tenant',label:'Tenant',ref:'tenants'},{k:'plan',label:'Plan',ref:'plans'},{k:'start_date',label:'Start',type:'date'},{k:'end_date',label:'End',type:'date'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'tenant',label:'Tenant',type:'select',ref:'tenants',req:1},
    {k:'plan',label:'Plan',type:'select',ref:'plans',req:1},
    {k:'start_date',label:'Start date',type:'date',req:1},
    {k:'end_date',label:'End date',type:'date',req:1},
    {k:'status',label:'Status',type:'select',opts:['Active','Expired','Cancelled'],req:1}],
  search:[],filters:[{k:'status',label:'Status',opts:'auto'}],sort:'start_date',sortDir:'desc'};

M.subscription_payments={key:'subscription_payments',title:'Subscription payments',singular:'subscription payment',group:'Platform',protected:true,
  sub:'Monthly payments received from tenants. Reversed, never erased.',
  columns:[{k:'tenant',label:'Tenant',ref:'tenants'},{k:'plan',label:'Plan',ref:'plans'},{k:'date',label:'Date',type:'date'},{k:'amount',label:'Amount',type:'money'},{k:'method',label:'Method'},{k:'status',label:'Status',type:'badge'}],
  fields:[
    {k:'tenant',label:'Tenant',type:'select',ref:'tenants',req:1},
    {k:'plan',label:'Plan',type:'select',ref:'plans',req:1},
    {k:'date',label:'Payment date',type:'date',req:1},
    {k:'amount',label:'Amount (PKR)',type:'money',req:1},
    {k:'method',label:'Method',type:'select',opts:['Bank Transfer','Card','Cash'],req:1},
    {k:'status',label:'Status',type:'select',opts:['Received','Pending','Reversed'],req:1}],
  search:[],filters:[{k:'status',label:'Status',opts:'auto'}],sort:'date',sortDir:'desc'};