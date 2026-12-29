/* Sample data for the LedgerLine demo tenant "Chenab Textiles (Pvt) Ltd".
   All figures are invented demo data. Journal entries are balanced:
   every entry debits one account and credits another by the same amount. */
function seedDB(){
  const d={};
  d.accounts=[
    {id:'a1001',code:'1001',name:'Cash in hand',type:'Asset',opening_balance:500000,description:'Notes and petty cash'},
    {id:'a1002',code:'1002',name:'Meezan Bank current account',type:'Asset',opening_balance:1250000,description:'Main operating account'},
    {id:'a1003',code:'1003',name:'Accounts receivable',type:'Asset',opening_balance:0,description:'Money customers owe us'},
    {id:'a1004',code:'1004',name:'Inventory',type:'Asset',opening_balance:300000,description:'Fabric and packing stock'},
    {id:'a1005',code:'1005',name:'Office equipment',type:'Asset',opening_balance:180000,description:'Machines and computers'},
    {id:'a2001',code:'2001',name:'Accounts payable',type:'Liability',opening_balance:0,description:'Money we owe suppliers'},
    {id:'a2002',code:'2002',name:'Sales tax payable',type:'Liability',opening_balance:0,description:'FBR sales tax collected'},
    {id:'a3001',code:'3001',name:"Owner's capital",type:'Equity',opening_balance:2230000,description:'Paid-in capital'},
    {id:'a4001',code:'4001',name:'Sales revenue',type:'Income',opening_balance:0,description:'Goods sold'},
    {id:'a4002',code:'4002',name:'Service revenue',type:'Income',opening_balance:0,description:'Stitching and dyeing services'},
    {id:'a5001',code:'5001',name:'Rent expense',type:'Expense',opening_balance:0,description:'Factory and office rent'},
    {id:'a5002',code:'5002',name:'Salaries expense',type:'Expense',opening_balance:0,description:'Staff salaries'},
    {id:'a5003',code:'5003',name:'Utilities expense',type:'Expense',opening_balance:0,description:'Electricity, gas, water'},
    {id:'a5004',code:'5004',name:'Office supplies expense',type:'Expense',opening_balance:0,description:'Stationery and consumables'}
  ];
  d.customers=[
    {id:'c1',name:'Ravi Textiles',email:'accounts@ravitextiles.example',phone:'0300-1112233',city:'Lahore',address:'12 Industrial Estate, Lahore',tax_no:'NTN 1234567-8'},
    {id:'c2',name:'Indus Retail Co',email:'buy@indusretail.example',phone:'0301-2223344',city:'Karachi',address:'Plot 45, Korangi Creek, Karachi',tax_no:'NTN 2345678-9'},
    {id:'c3',name:'Chenab Traders',email:'info@chenabtraders.example',phone:'0321-3334455',city:'Faisalabad',address:'Jhang Road, Faisalabad',tax_no:'NTN 3456789-0'},
    {id:'c4',name:'Margalla Exports',email:'orders@margalla.example',phone:'0333-4445566',city:'Islamabad',address:'Blue Area, Islamabad',tax_no:'NTN 4567890-1'},
    {id:'c5',name:'Hafiz Corner Shop',email:'hafiz.shop@example',phone:'0345-5556677',city:'Multan',address:'Hussain Agahi, Multan',tax_no:''}
  ];
  d.suppliers=[
    {id:'s1',name:'Pak Steel Supply',email:'sales@paksteel.example',phone:'042-35771100',city:'Lahore',address:'Badami Bagh, Lahore',tax_no:'NTN 5556667-1'},
    {id:'s2',name:'Lahore Paper House',email:'orders@lhpaper.example',phone:'042-37882200',city:'Lahore',address:'Urdu Bazar, Lahore',tax_no:'NTN 6667778-2'},
    {id:'s3',name:'Sialkot Tools Co',email:'info@skttools.example',phone:'052-4265500',city:'Sialkot',address:'Small Industries Estate, Sialkot',tax_no:'NTN 7778889-3'},
    {id:'s4',name:'Indus Freight Services',email:'booking@indusfreight.example',phone:'021-34559900',city:'Karachi',address:'Port Qasim, Karachi',tax_no:'NTN 8889990-4'}
  ];
  d.items=[
    {id:'i1',name:'Cotton fabric roll (per roll)',type:'Product',price:4200,tax_percent:18,description:'Greige cotton, 100 metres per roll'},
    {id:'i2',name:'Stitching service (per batch)',type:'Service',price:15000,tax_percent:0,description:'Contract stitching, 500 pieces per batch'},
    {id:'i3',name:'Dyeing service (per batch)',type:'Service',price:8500,tax_percent:18,description:'Reactive dyeing, standard shades'},
    {id:'i4',name:'Packing material (per bundle)',type:'Product',price:900,tax_percent:18,description:'Cartons and poly bags'},
    {id:'i5',name:'Embroidery design (per design)',type:'Service',price:12000,tax_percent:18,description:'Digitised embroidery pattern'}
  ];
  d.tax_rates=[
    {id:'t1',name:'Sales Tax 18%',rate:18,applies_to:'Both',status:'Active'},
    {id:'t2',name:'Zero-rated exports 0%',rate:0,applies_to:'Sales',status:'Active'},
    {id:'t3',name:'Punjab services 16%',rate:16,applies_to:'Sales',status:'Active'}
  ];
  d.quotations=[
    {id:'q1',number:'QTN-0001',customer:'c2',date:'2025-01-10',valid_until:'2025-01-31',subtotal:120000,tax:21600,status:'Sent',notes:'Monthly retail supply order'},
    {id:'q2',number:'QTN-0002',customer:'c4',date:'2025-01-15',valid_until:'2025-02-15',subtotal:260000,tax:0,status:'Accepted',notes:'Zero-rated export order'},
    {id:'q3',number:'QTN-0003',customer:'c5',date:'2025-02-05',valid_until:'2025-03-05',subtotal:54000,tax:9720,status:'Draft',notes:'Waiting for shop confirmation'},
    {id:'q4',number:'QTN-0004',customer:'c3',date:'2024-12-18',valid_until:'2025-01-18',subtotal:180000,tax:32400,status:'Rejected',notes:'Customer chose another supplier'}
  ];
  d.invoices=[
    {id:'v1',number:'INV-0001',customer:'c1',date:'2024-11-08',due_date:'2024-12-08',subtotal:168000,tax:30240,total:198240,status:'Paid',notes:'Fabric rolls, 40 units'},
    {id:'v2',number:'INV-0002',customer:'c2',date:'2024-12-03',due_date:'2025-01-02',subtotal:95000,tax:17100,total:112100,status:'Paid',notes:'Retail supply order'},
    {id:'v3',number:'INV-0003',customer:'c3',date:'2025-01-06',due_date:'2025-02-05',subtotal:240000,tax:43200,total:283200,status:'Partially Paid',notes:'Dyeing batches 12 to 19'},
    {id:'v4',number:'INV-0004',customer:'c4',date:'2025-01-18',due_date:'2025-02-17',subtotal:150000,tax:0,total:150000,status:'Sent',notes:'Export order, zero-rated'},
    {id:'v5',number:'INV-0005',customer:'c1',date:'2025-02-01',due_date:'2025-03-03',subtotal:210000,tax:37800,total:247800,status:'Partially Paid',notes:'February fabric supply'},
    {id:'v6',number:'INV-0006',customer:'c5',date:'2025-02-10',due_date:'2025-03-12',subtotal:45000,tax:8100,total:53100,status:'Draft',notes:'Not sent yet'}
  ];
  d.recurring=[
    {id:'r1',name:'Indus retail monthly supply',customer:'c2',amount:112100,frequency:'Monthly',next_date:'2025-03-01',status:'Active'},
    {id:'r2',name:'Margalla quarterly export',customer:'c4',amount:150000,frequency:'Quarterly',next_date:'2025-04-01',status:'Active'},
    {id:'r3',name:'Hafiz shop monthly order',customer:'c5',amount:53100,frequency:'Monthly',next_date:'2025-03-05',status:'Paused'}
  ];
  d.credit_notes=[
    {id:'cn1',number:'CN-0001',customer:'c1',invoice_no:'INV-0005',date:'2025-02-12',amount:25000,reason:'Price adjustment on 5 fabric rolls',status:'Issued'}
  ];
  d.bills=[
    {id:'b1',number:'BILL-0001',supplier:'s1',date:'2024-12-10',due_date:'2025-01-09',amount:145000,status:'Paid',notes:'Steel shelving for store'},
    {id:'b2',number:'BILL-0002',supplier:'s2',date:'2025-01-04',due_date:'2025-02-03',amount:38000,status:'Unpaid',notes:'Cartons and stationery'},
    {id:'b3',number:'BILL-0003',supplier:'s3',date:'2025-01-22',due_date:'2025-02-21',amount:62500,status:'Partially Paid',notes:'Cutting tools replacement'},
    {id:'b4',number:'BILL-0004',supplier:'s4',date:'2025-02-03',due_date:'2025-03-05',amount:27500,status:'Unpaid',notes:'Freight for export consignment'}
  ];
  d.receipts=[
    {id:'rc1',number:'RCP-0001',customer:'c1',invoice_no:'INV-0001',date:'2024-11-20',amount:198240,method:'Bank Transfer',status:'Cleared'},
    {id:'rc2',number:'RCP-0002',customer:'c2',invoice_no:'INV-0002',date:'2024-12-15',amount:112100,method:'Bank Transfer',status:'Cleared'},
    {id:'rc3',number:'RCP-0003',customer:'c3',invoice_no:'INV-0003',date:'2025-01-25',amount:100000,method:'Cheque',status:'Cleared'},
    {id:'rc4',number:'RCP-0004',customer:'c1',invoice_no:'INV-0005',date:'2025-02-14',amount:150000,method:'Bank Transfer',status:'Cleared'}
  ];
  d.payments=[
    {id:'p1',number:'PAY-0001',supplier:'s1',bill_no:'BILL-0001',date:'2024-12-28',amount:145000,method:'Bank Transfer',status:'Completed'},
    {id:'p2',number:'PAY-0002',supplier:'s3',bill_no:'BILL-0003',date:'2025-01-30',amount:30000,method:'Cheque',status:'Completed'},
    {id:'p3',number:'PAY-0003',supplier:'s2',bill_no:'BILL-0002',date:'2025-02-06',amount:15000,method:'Cash',status:'Completed'}
  ];
  d.expenses=[
    {id:'e1',date:'2025-01-05',category:'Rent',description:'Factory rent, January',amount:85000,paid_from:'a1001',status:'Recorded'},
    {id:'e2',date:'2025-01-08',category:'Salaries',description:'Staff salaries, December',amount:420000,paid_from:'a1002',status:'Recorded'},
    {id:'e3',date:'2025-01-12',category:'Utilities',description:'Electricity bill, December',amount:36500,paid_from:'a1001',status:'Recorded'},
    {id:'e4',date:'2025-01-20',category:'Office',description:'Stationery and printer ink',amount:18500,paid_from:'a1001',status:'Recorded'},
    {id:'e5',date:'2025-02-08',category:'Utilities',description:'Electricity bill, January',amount:34200,paid_from:'a1001',status:'Recorded'}
  ];
  d.bank_accounts=[
    {id:'ba1',name:'Meezan Bank current',bank:'Meezan Bank',account_no:'0123-4567890-01',type:'Current',opening_balance:1250000},
    {id:'ba2',name:'Cash in hand',bank:'Not applicable',account_no:'-',type:'Cash',opening_balance:500000}
  ];
  d.bank_reconciliation=[
    {id:'br1',bank_account:'ba1',statement_date:'2025-01-31',statement_balance:1240000,book_balance:1250000,difference:-10000,status:'Pending',notes:'One cheque not yet presented by supplier'},
    {id:'br2',bank_account:'ba2',statement_date:'2024-12-31',statement_balance:500000,book_balance:500000,difference:0,status:'Reconciled',notes:'Month-end cash count matched'}
  ];
  d.journal_entries=[
    {id:'j1',number:'JE-0001',date:'2025-01-05',description:'Rent paid for January',debit_account:'a5001',credit_account:'a1001',amount:85000,status:'Posted'},
    {id:'j2',number:'JE-0002',date:'2025-01-08',description:'Salaries for December',debit_account:'a5002',credit_account:'a1002',amount:420000,status:'Posted'},
    {id:'j3',number:'JE-0003',date:'2025-01-12',description:'Electricity bill paid',debit_account:'a5003',credit_account:'a1001',amount:36500,status:'Posted'},
    {id:'j4',number:'JE-0004',date:'2025-01-15',description:'Cash sale recorded',debit_account:'a1001',credit_account:'a4001',amount:250000,status:'Posted'},
    {id:'j5',number:'JE-0005',date:'2025-01-20',description:'Office supplies purchased',debit_account:'a5004',credit_account:'a1001',amount:18500,status:'Posted'},
    {id:'j6',number:'JE-0006',date:'2025-02-02',description:'Service revenue received in bank',debit_account:'a1002',credit_account:'a4002',amount:320000,status:'Posted'}
  ];
  d.budgets=[
    {id:'bg1',account:'a4001',period:'2025-01',planned_amount:900000,actual_amount:250000,notes:'Cash sales only; credit sales booked on invoices'},
    {id:'bg2',account:'a5001',period:'2025-01',planned_amount:85000,actual_amount:85000,notes:''},
    {id:'bg3',account:'a5002',period:'2025-01',planned_amount:420000,actual_amount:420000,notes:''},
    {id:'bg4',account:'a4002',period:'2025-02',planned_amount:400000,actual_amount:320000,notes:''}
  ];
  d.fixed_assets=[
    {id:'fa1',name:'Sewing machines (12 units)',category:'Machinery',purchase_date:'2023-06-15',cost:180000,salvage_value:20000,life_years:8,method:'Straight line',status:'In Use'},
    {id:'fa2',name:'Office computers (4 units)',category:'IT equipment',purchase_date:'2024-03-01',cost:150000,salvage_value:15000,life_years:5,method:'Straight line',status:'In Use'},
    {id:'fa3',name:'Delivery van',category:'Vehicles',purchase_date:'2022-11-20',cost:950000,salvage_value:100000,life_years:10,method:'Straight line',status:'In Use'}
  ];
  d.users=[
    {id:'u1',name:'Ayesha Khan',email:'ayesha@chenabtextiles.example',role:'Owner',branch:'br1',status:'Active'},
    {id:'u2',name:'Bilal Ahmed',email:'bilal@chenabtextiles.example',role:'Accountant',branch:'br1',status:'Active'},
    {id:'u3',name:'Sara Malik',email:'sara@chenabtextiles.example',role:'Viewer',branch:'br2',status:'Active'}
  ];
  d.branches=[
    {id:'br1',name:'Head Office',city:'Lahore',address:'12 Industrial Estate, Lahore',phone:'042-35210000',manager:'Ayesha Khan'},
    {id:'br2',name:'Karachi Branch',city:'Karachi',address:'Plot 9, SITE Area, Karachi',phone:'021-34560000',manager:'Sara Malik'}
  ];
  d.settings=[
    {id:'st1',key:'company_name',value:'Chenab Textiles (Pvt) Ltd',notes:'Shown on invoices and reports'},
    {id:'st2',key:'currency',value:'PKR',notes:'Pakistani Rupee'},
    {id:'st3',key:'fiscal_year_start',value:'2025-01-01',notes:'Financial year begins'},
    {id:'st4',key:'invoice_terms',value:'Payment due within 30 days. Bank: Meezan Bank, 0123-4567890-01.',notes:'Printed at the bottom of invoices'}
  ];
  d.notifications=[
    {id:'n1',title:'Invoice INV-0003 is past its due date',message:'INV-0003 for Chenab Traders was due on 2025-02-05 and is still partially unpaid.',date:'2025-02-06',related_module:'Invoices',status:'Unread'},
    {id:'n2',title:'Recurring invoice due soon',message:'Indus retail monthly supply is scheduled for 2025-03-01.',date:'2025-02-15',related_module:'Recurring invoices',status:'Unread'},
    {id:'n3',title:'Bank reconciliation pending',message:'Meezan Bank current account has a pending reconciliation for January.',date:'2025-02-01',related_module:'Bank reconciliation',status:'Read'}
  ];
  d.contact_messages=[
    {id:'m1',name:'Usman Tariq',email:'usman.tariq@example.com',subject:'Question about pricing',message:'Salaam, does the PKR 6,000 plan include bank reconciliation for two bank accounts?',date:'2025-02-09',status:'New'}
  ];
  d.tenants=[
    {id:'tn1',name:'Chenab Textiles (Pvt) Ltd',owner_email:'ayesha@chenabtextiles.example',plan:'pl1',status:'Active',created_on:'2024-10-01'},
    {id:'tn2',name:'Sialkot Sports Co',owner_email:'admin@sialkotsports.example',plan:'pl1',status:'Trial',created_on:'2025-01-20'},
    {id:'tn3',name:'Margalla Traders',owner_email:'owner@margallatraders.example',plan:'pl2',status:'Suspended',created_on:'2024-08-14'}
  ];
  d.plans=[
    {id:'pl1',name:'Starter',price:6000,billing:'Monthly',features:'Invoicing, bills, expenses, 1 user, 1 branch, email support',status:'Active'},
    {id:'pl2',name:'Growth',price:12000,billing:'Monthly',features:'Everything in Starter plus recurring invoices, budgets, 5 users, 3 branches',status:'Active'},
    {id:'pl3',name:'Enterprise',price:25000,billing:'Monthly',features:'Everything in Growth plus fixed assets, audit log export, unlimited users and branches',status:'Active'}
  ];
  d.subscriptions=[
    {id:'sub1',tenant:'tn1',plan:'pl1',start_date:'2024-10-01',end_date:'2025-10-01',status:'Active'},
    {id:'sub2',tenant:'tn2',plan:'pl1',start_date:'2025-01-20',end_date:'2025-02-20',status:'Active'},
    {id:'sub3',tenant:'tn3',plan:'pl2',start_date:'2024-08-14',end_date:'2025-01-14',status:'Expired'}
  ];
  d.subscription_payments=[
    {id:'sp1',tenant:'tn1',plan:'pl1',date:'2025-01-05',amount:6000,method:'Bank Transfer',status:'Received'},
    {id:'sp2',tenant:'tn1',plan:'pl1',date:'2025-02-05',amount:6000,method:'Bank Transfer',status:'Received'},
    {id:'sp3',tenant:'tn2',plan:'pl1',date:'2025-01-20',amount:6000,method:'Card',status:'Received'}
  ];
  d.audit_log=[
    {id:'al1',date:'2025-02-14 11:20',user:'Bilal Ahmed',action:'Created',module:'receipts',record:'RCP-0004',reason:''},
    {id:'al2',date:'2025-02-12 16:05',user:'Ayesha Khan',action:'Created',module:'credit_notes',record:'CN-0001',reason:''},
    {id:'al3',date:'2025-02-02 09:41',user:'Bilal Ahmed',action:'Created',module:'journal_entries',record:'JE-0006',reason:''}
  ];
  return d;
}