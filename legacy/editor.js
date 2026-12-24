'use strict';
const $ = (s,root=document)=>root.querySelector(s);
const all = (s,root=document)=>Array.from(root.querySelectorAll(s));
const esc = (s='')=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icons={
 down:'M5 9l7 7 7-7',back:'M15 5l-7 7 7 7',up:'M5 15l7-7 7 7',
 edit:'M4 16L16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4M12 21h9',
 ok:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7',
 sort:'M2 5h12M2 12h9m-9 7h12m4-16v17m-3-3 3 3 4-4',
 lines:'M2 6l3-3 3 3M5 3v18m-3-3 3 3 3-3M12 5h10m-10 7h10m-10 7h10',
 spacing:'M3 3h6v6H3zM3 15h6v6H3zM13 4h9m-9 4h9m-9 8h9m-9 4h9',
 margin:'M3 3h18v18H3zM7 2v20M17 2v20M2 7h20M2 17h20',
 title:'M3 3h11m-5.5 0v9m-3 0h6m6-7v7m-2 0h4M3 16h18M3 20h16',
 more:'M3 12h.1m8.9 0h.1m8.9 0h.1',
 robot:'M4 8q0-2 2-2h12q2 0 2 2v10q0 2-2 2H6q-2 0-2-2zM1 11v4m22-4v4M12 6V2m-1 0h2M9 12v2m6-2v2',
 doc:'M19 14v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4h9M7 8h5M7 12h3m2 2 8-8 2 2-8 8-3 1z',
 template:'M10 2l12 3-4 16L6 18zM5 6 2 17l11 5m-2-14 6 1.5m-7 2.5 5 1',
 eye:'M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 manage:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 work:'M3 7h18v13H3zM8 7V4h8v3M3 11l9 3 9-3M12 13v2',
 edu:'M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6M22 9v8',
 custom:'M4 4h5a3 3 0 1 1 6 0h5v5a3 3 0 1 0 0 6v5h-5a3 3 0 1 0-6 0H4v-5a3 3 0 1 1 0-6z',
 project:'M3 4h18v6H3zM3 14h18v6H3zM6 7h1m-1 10h1',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2q0-5 8-5t8 5v2z',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 plus:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12h10m-5-5v10',
 download:'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',
 undo:'M9 5l-6 6 6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 1-1 2m0 3h.1'
};
const icon=k=>k?'<svg class="'+k+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?5:1.65)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>':'';
const btn=(act,label='',ic='',cls='',tip='',attrs='')=>'<button type="button" data-act="'+act+'" class="'+cls+'" '+(tip?'title="'+esc(tip)+'" aria-label="'+esc(tip)+'"':'')+' '+attrs+'>'+icon(ic)+label+'</button>';
const small=(act,ic,tip)=>btn(act,'',ic,'small',tip);
const key='resume-wang-v1', defaults={size:12,font:'微软雅黑',space:4,line:13,margin:35,top:45,color:'#4183ff',template:'wave',icons:true};
const fonts={'微软雅黑':'Resume,"Microsoft YaHei","PingFang SC",sans-serif','苹方':'"PingFang SC",sans-serif','宋体':'"Songti SC",SimSun,serif','黑体':'"Heiti SC",SimHei,sans-serif','楷体':'Kaiti SC,KaiTi,serif','Arial':'Arial,sans-serif'};
// Role-specific outlines are used only for blank documents.
const designs={};
function design(id,name,color,groups,keywords,traits,outline){
 designs[id]={name,color:'#'+color,groups:groups.split(' '),keywords,traits,outline:outline.split(' ')};
}
design('campus','应届生 · 初航','2560be','校招 实习','大学生 通用 暑期实习','banner tabs','教育经历 实习经历 校园经历 项目经历 荣誉奖项 专业技能');
design('frontend','Web 前端','13475a','互联网 校招 社招','前端开发 JavaScript React Vue 程序员','left dark bar round','专业技能 项目经历 工作经历 开源作品 教育经历');
design('research','科研技术','753544','学术 校招','研究所 硕士 博士 国企 研发','serif middle ruled','教育经历 研究方向 科研经历 学术成果 荣誉奖项 专业技能');
design('ux','交互设计','7351bd','设计 实习 互联网','AI Designer UI UX 设计师 作品集','portrait count wash round','教育经历 设计项目 实习经历 作品集 设计工具');
design('wave','经典波纹','4183ff','社招 互联网','前端开发 通用 原版','','个人优势 工作经历 教育经历 项目经历 个人项目');
design('product','产品经理','126f76','互联网 社招','产品策划 B端 需求 用户研究','track portrait','个人优势 工作经历 产品项目 业务成果 教育经历');
design('finance','金融投行','253c60','商务 校招 实习','经济 银行 证券 基金','serif stripe bands','教育经历 实习经历 投研项目 校园经历 语言与证书');
design('media','新媒体运营','b74231','设计 社招','内容 传媒 传播 文案 市场 广告','right count round','个人简介 运营经历 代表作品 数据成果 专业技能 教育经历');
design('cpp','C++ 开发','244375','互联网 校招','C语言 程序员 系统 软件工程 科技岗位','stripe code','教育经历 专业技能 项目经历 实习经历 竞赛获奖');
design('admin','行政管理','803127','商务 校招','机关 服务中心 事业单位 国企 后勤','serif box double','教育经历 实习经历 校园经历 志愿服务 荣誉奖项 技能证书');
design('intern','在校实习','168468','实习 校招','大三 大学生 寒假 暑期 实习生','middle soft round','教育经历 课程项目 校园经历 社会实践 技能证书');
design('data','数据分析','2758ab','互联网 实习','Python SQL 大数据 数据科学 统计','left tabs','教育经历 专业技能 分析项目 实习经历 竞赛获奖');
design('strategy','战略咨询','202930','商务 社招','管理咨询 咨询顾问 行业研究','middle double','个人简介 工作经历 咨询项目 教育经历 语言与证书');
design('teacher','教师招聘','966026','校招 学术','教育培训 教学 师范 教师资格证','portrait soft wash','教育经历 教学经历 教研成果 校园经历 技能证书');
design('backend','Java 后端','32435d','互联网 社招','服务端 Go 程序员 架构师','banner code','技术栈 工作经历 项目经历 开源贡献 教育经历');
design('brand','品牌视觉','963b68','设计 实习','平面设计 美工 广告 艺术 品牌公关','right dark ruled','个人简介 设计项目 品牌实践 作品集 专业技能 教育经历');
design('simple','商务简洁','4183ff','商务 社招','通用 求职','','个人优势 工作经历 教育经历 项目经历 个人项目');
design('grad','保研推免','205a52','校招 学术','研究生 夏令营 高校 申请','serif middle tabs','教育经历 专业排名 科研经历 学科竞赛 荣誉奖项 社会实践');
design('hardware','硬件研发','24557b','校招 实习','电子信息 芯片 光学 嵌入式 通信 科技研发精英计划','box bar','教育经历 专业技能 研发项目 实习经历 专利与竞赛');
design('sales','销售管理','995027','商务 社招','商务拓展 快消 客户 采购 贸易','banner count','业绩概览 工作经历 重点客户 销售项目 教育经历');
design('ai','算法工程师','3c4c8b','学术 互联网 校招','AI 机器学习 人工智能 Python 科技岗位','left ruled','教育经历 研究方向 算法项目 实习经历 论文与专利 专业技能');
design('account','财务审计','283e56','商务 实习','四大 会计 金融 事务所','serif portrait ruled','教育经历 实习经历 审计项目 校园经历 专业证书');
design('law','法律实务','333333','商务 校招','法务 律师 法学 律所','serif stripe double','教育经历 法律实习 案例研究 社会实践 资格证书');
design('trainee','管理培训生','13678b','校招 商务','制造业 管培生 工商管理 快消','middle track','教育经历 实习经历 领导力实践 项目经历 荣誉奖项 语言能力');
design('plain','极简线条','4183ff','校招 社招','通用 极简','','个人优势 工作经历 教育经历 项目经历 个人项目');
design('graduate','考研复试','27517c','学术 校招','硕士 研究生 复试调剂','serif wash bands','教育经历 初试成绩 科研经历 毕业设计 获奖情况 专业技能');
design('game','游戏策划','5844a2','设计 互联网','游戏设计 游戏运营 程序员','banner round soft','个人优势 游戏项目 策划作品 游戏经历 工作经历 教育经历');
design('medical','医药健康','167d83','学术 实习','医学 医疗 护理 医院 临床','right bar round','教育经历 临床实习 科研经历 专业技能 资格证书');
design('center','居中波纹','4183ff','校招 实习','通用','','个人优势 工作经历 教育经历 项目经历 个人项目');
design('ecommerce','电商运营','b05722','互联网 商务 社招','电子商务 市场营销 直播 跨境','wash round bar','业绩概览 工作经历 运营项目 专业技能 教育经历');
design('quality','测试运维','26605a','互联网 社招','软件测试 网络安全 SRE 自动化','portrait code','技术栈 工作经历 项目经历 专业证书 教育经历');
design('architecture','建筑设计','45443e','设计 校招','房地产 规划 空间 工业设计','stripe count','教育经历 设计项目 实习经历 作品集 竞赛获奖 专业技能');
const templates=Object.fromEntries(Object.entries(designs).map(([id,d])=>[id,d.name]));
function templateStyle(id,source){
 const d=designs[id];
 if(source?.template===id)return {...source};
 const compact=/left|right/.test(d.traits);
 return {...defaults,...(d.traits?{top:30,margin:32,space:3}:{}),
  ...(compact?{size:11,line:12,space:2,margin:24}:{}),
  ...(d.traits.includes('serif')?{font:'宋体'}:{}),color:d.color,template:id};
}
function blankSections(id){
 return designs[id].outline.map(title=>({
  title,items:[],type:title==='教育经历'?'edu':/项目|实践|毕业设计/.test(title)?'project':/经历|实习/.test(title)?'work':'custom'
 }));
}
const fresh=()=>({title:'我的简历',info:{},sections:[],style:{...defaults}});
const originalKey=key+'-original';
function localOriginal(){
 try{return JSON.parse(localStorage.getItem(originalKey))}catch{return null}
}
let cv=fresh(),active='',preview=false,zoom=720,menu='',timer,failed=false;
const editor=$('#editor'),viewer=$('#viewer'),pages=$('#pages'),popup=$('#popup'),modal=$('#modal');
const undo=[],redo=[];
function toast(msg){
 clearTimeout(timer);$('#toast').textContent=msg;$('#toast').hidden=false;
 timer=setTimeout(()=>$('#toast').hidden=true,2600);
}
function safeHTML(markup){
 const t=document.createElement('template');
 t.innerHTML=markup;
 function clean(node){
  if(node.nodeType===3)return esc(node.data);
  const tag=node.localName;
  if(tag==='br')return '<br>';
  const inner=[...node.childNodes].map(clean).join('');
  if(tag==='a' && /^https?:\/\//i.test(node.getAttribute('href')))return '<a href="'+esc(node.getAttribute('href'))+'" target="_blank" rel="noopener noreferrer">'+inner+'</a>';
  if(!['ol','ul','li','b','i','u','strong','em','div','p','s','strike'].includes(tag))return inner;
  return '<'+tag+'>'+inner+'</'+tag+'>';
 }
 return clean(t.content);
}
function validate(data){
 if(!data.info||!Array.isArray(data.sections)||!data.title)throw Error();
 const info={};
 for(const k of ['name','job','phone','city','email','photo','website','extra'])info[k]=String(data.info[k]??'');
 if(info.photo==='assets/photo.jpg')info.photo=localOriginal()?.info?.photo||'';
 if(!/^data:image\/(png|jpeg|webp);base64,[\da-z+/=]+$/i.test(info.photo))info.photo='';
 const sections=data.sections.map(s=>({
  title:String(s.title),type:['custom','work','project','edu'].includes(s.type)?s.type:'custom',hidden:!!s.hidden,
  items:s.items.map(it=>({...Object.fromEntries(['title','city','dept','start','end','role'].map(k=>[k,String(it[k]??'')])),hidden:!!it.hidden,extraGap:it.extraGap===true,body:safeHTML(it.body||'')}))
 }));
 const style={...defaults},v=data.style||{};
 for(const k of ['margin','size','line','space','top'])if(Number.isFinite(v[k])&&v[k]>=0&&v[k]<=90)style[k]=v[k];
 style.size=Math.max(8,Math.min(20,style.size));style.line=Math.max(8,style.line);
 if(Object.hasOwn(fonts,v.font))style.font=v.font;
 if(Object.hasOwn(templates,v.template))style.template=v.template;
 if(/^#[a-f\d]{6}$/i.test(v.color))style.color=v.color;
 style.icons=v.icons!==false;
 return {title:String(data.title),info,sections,style};
}

let last=JSON.stringify(cv),lastEdit=0;
function save(group=false){
 const next=JSON.stringify(cv);
 if(next!==last){
  if(Date.now()-autoTime>300000){snapshot('自动保存',last,true);autoTime=Date.now()}
  if(!group||Date.now()-lastEdit>700)undo.push(last);
  if(undo.length>45)undo.shift();
  lastEdit=group?Date.now():0;redo.length=0;last=next;
 }
 try{storeDraft();failed=false}catch{failed=true;toast('本地保存失败，请导出 JSON 备份')}
 document.title=cv.title;
 if($('.status span'))$('.status span').textContent=failed?'未保存':'已保存到本地';
}
function historyStep(from,to){
 if(!from.length)return toast('没有更多记录');
 to.push(last);last=from.pop();cv=JSON.parse(last);lastEdit=0;active='';save();render();
}
function bar(){
 const s=cv.style;
 const select=(k,options,title)=>'<label>'+icon('down')+'<select data-setting="'+k+'" aria-label="'+title+'">'+options.map(v=>'<option '+(s[k]===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
 const drop=(k,t,i,l='')=>btn(k,l+icon('down'),i,'',t);
 $('#bar').innerHTML=btn(preview?'preview':'library',preview?'返回编辑':'我的简历','back')+
 '<button id="title" data-act="rename" title="'+esc(cv.title)+'"><span>'+esc(cv.title)+'</span>'+icon('edit')+'</button>'+
 '<div class="status">'+icon('ok')+'<span>'+(failed?'未保存':'已保存到本地')+'</span></div>'+
 '<div class="tools">'+btn('fit','智能一页','','outline')+btn('manage','','sort','','调整模块顺序')+
 select('font',Object.keys(fonts),'字体')+select('size',[8,9,10,11,12,13,14,15,16,17,18,19,20],'字号')+
 drop('line','行距','lines')+drop('space','段间距','spacing')+drop('margin','页边距','margin')+
 drop('color','主题色','','<i class="swatch" style="--c:'+s.color+'"></i>')+drop('headings','标题样式','title')+
 drop('templates','模板样式','','模板样式')+drop('manage','模块管理','','模块管理')+'</div>'+
 btn('preview',preview?'编辑':'预览','','outline optional')+btn('print','导出 PDF','','primary outline','下载 PDF')+btn('history','版本历史','','outline optional')+btn('more','','more','outline','更多操作');
 $('#rail').innerHTML=btn('home','简历编辑','doc','current')+btn('history','版本历史','clock')+btn('templates','简历模板','template')+btn('manage','模块管理','manage')+btn('preview','简历预览','eye')+btn('backup','备份恢复','work')+'<div class="spacer"></div>'+smallRound('undo','撤销')+smallRound('redo','重做')+btn('print','','download','round','下载 PDF')+btn('help','','help','round','使用帮助');
}
function smallRound(k,t){return btn(k,'',k,'round',t)}
function summary(k,it){
 if(k==='info')return '<strong>'+esc(it.name||'填写基本信息')+'</strong><div>'+esc([it.phone,it.email].filter(Boolean).join(' | '))+'</div>';
 const sub=[it.role,[it.start,it.end].filter(Boolean).join(' - ')].filter(Boolean).join(' | ');
 return (it.title?'<strong>'+esc(it.title)+'</strong>':'')+(sub?'<div>'+esc(sub)+'</div>':'');
}
const infoFields={name:'姓名',job:'求职意向',phone:'手机号码',email:'电子邮箱',city:'所在城市',website:'个人主页',extra:'其他信息'};
function form(k,it,type){
 const basic=k==='info',edu=type==='edu',work=type==='work';
 const fields=basic?infoFields:{title:edu?'学校名称':work?'公司名称':type==='project'?'项目名称':'标题（选填）',city:'地点',role:edu?'专业':work?'职位':'担任角色',dept:edu?'学历':work?'部门':'所属单位',start:'开始时间',end:'结束时间'};
 const inputs=Object.entries(fields).map(([key,name])=>'<label>'+name+'<input data-key="'+key+'" value="'+esc(it[key])+'" placeholder="'+(key==='start'?'YYYY.MM':key==='end'?'YYYY.MM 或 至今':'请输入'+name)+'"></label>').join('');
 const format=[['bold','<b>B</b>','加粗'],['italic','<i>I</i>','斜体'],['underline','<u>U</u>','下划线'],['insertOrderedList','1. ☰','编号列表'],['insertUnorderedList','• ☰','项目列表'],['createLink','链接','插入链接'],['removeFormat','清除','清除格式']];
 const rich='<div class="full"><span class="field">详细描述</span><div class="richbox"><div class="format">'+format.map(([cmd,label,title])=>btn('format',label,'','',title,'data-cmd="'+cmd+'"')).join('')+'</div><div class="rich" contenteditable="true" role="textbox" aria-label="详细描述" spellcheck="false">'+it.body+'</div></div></div>';
 const photo='<div class="photoBox">'+(it.photo?'<img src="'+it.photo+'" alt="证件照">':'')+btn('photo',it.photo?'更换照片':'上传照片','','outline')+(it.photo?btn('removePhoto','移除'):'')+'</div>';
 return '<div class="form">'+(basic?photo:'')+'<div class="fields">'+inputs+(basic?'':rich)+'</div><div class="actions">'+(basic?'':btn('moveUp','上移','up')+btn('moveDown','下移','down')+btn('duplicate','复制'))+btn('done','完成','','primary')+'</div></div>';
}
function card(k,it,type){
 const open=active===k;
 return '<div class="card '+(it.hidden?'omitted ':'')+(open?'open':'')+'" data-id="'+k+'"><div class="entry" data-act="toggle" role="button" tabindex="0" aria-label="编辑'+esc(it.title||it.name||'描述')+'"><div class="summary">'+summary(k,it)+'</div>'+(k==='info'?'':small('visibility',it.hidden?'hide':'eye',it.hidden?'显示这段经历':'隐藏这段经历')+small('delete','trash','删除经历')+small('toggle','down',open?'收起':'展开'))+'</div>'+(open?form(k,it,type):'')+'</div>';
}
function jumpBar(){
 return '<div class="jumpBar"><select id="jump" aria-label="跳转到模块"><option value="">跳转到模块</option><option value="basic">基本信息</option>'+
 cv.sections.map((s,i)=>s.hidden?'':'<option value="'+i+'">'+esc(s.title)+'</option>').join('')+'</select><span class="tip"></span>'+btn('check','检查','ok','checkNow')+'</div>';
}
editor.addEventListener('change',e=>{
 if(e.target.id!=='jump'||!e.target.value)return;
 const target=$(e.target.value==='basic'?'#basic':'section[data-section="'+e.target.value+'"]');
 e.target.value='';target?.scrollIntoView({block:'start',behavior:'smooth'});
});
function sidebar(){
 editor.innerHTML=jumpBar()+'<section id="basic"><div class="heading"><i>'+icon('user')+'</i><h2>基本信息</h2><div class="spacer"></div>'+small('basic','down','编辑基本信息')+'</div>'+card('info',cv.info,'user')+'</section>'+cv.sections.map((s,i)=>s.hidden?'':'<section data-section="'+i+'"><div class="heading"><i>'+icon(s.type)+'</i><h2>'+esc(s.title)+'</h2>'+small('renameSection','edit','修改模块名称')+'<span class="spacer"></span>'+(s.items.length>1?small('sort','sort','调整经历顺序'):'')+small('deleteSection','trash','删除模块')+'</div>'+s.items.map((it,j)=>card(i+'-'+j,it,s.type)).join('')+btn('add','添加一段'+esc(s.title),'plus','add soft')+'</section>').join('')+btn('addSection','添加自定义模块','plus','outline');
 updateTip();
}
function updateTip(){
 const tip=$('.tip');
 if(tip)tip.textContent=pages.children.length+' 页 · '+cv.sections.filter(s=>!s.hidden).reduce((n,s)=>n+s.items.filter(it=>!it.hidden).length,0)+' 段';
}
// Lay out individual paragraphs at print size, then scale only the page frames.
function scale(){
 const w=Math.min(preview?900:zoom,Math.max(250,viewer.clientWidth-32)),ratio=w/(595*4/3);
 pages.style.width=w+'px';
 for(const f of pages.children){
  f.style.height=w*842/595+'px';
  f.firstChild.style.transform='scale('+ratio+')';
 }
}
function paragraphs(body,emit){
 const t=document.createElement('template');t.innerHTML=body;
 function visit(node){
  let buf='',index=0;
  function flush(){if(buf){emit(buf,'');buf=''}}
  for(const child of node.childNodes){
   const tag=child.localName;
   if(['ul','ol','p','div','li'].includes(tag)){
    flush();
    if(tag==='li')emit(child.innerHTML,node.localName==='ol'?(++index)+'.':'•');
    else visit(child);
   }else if(tag==='br'){emit(buf||'<br>','');buf=''}
   else buf+=child.outerHTML??esc(child.data);
  }
  flush();
 }
 visit(t.content);
}
function paint(){layoutDocument(cv,pages)}
function layoutDocument(cv,pages){
 const s=cv.style,b=cv.info,r=s.size/12;
 const line=Math.max(s.line,10.5*r);
 const rows=[];
 function row(k,cls,html,marker=''){
  const el=document.createElement('div');
  el.className='unit '+cls;
  el.dataset.id=k;
  if(marker){el.classList.add('numbered');el.dataset.marker=marker}
  el.innerHTML=html;rows.push(el);
 }
 const traits=designs[s.template].traits,sidebar=/left|right/.test(traits);
 const contacts=[b.phone,b.email,b.city,b.website,b.extra].filter(Boolean).map(esc).join(sidebar?'<br>':' 丨');
 row('info','identity',(b.photo?'<img alt="证件照" src="'+b.photo+'">':'')+'<b>'+esc(b.name)+'</b><div>'+contacts+'</div><span class="job">'+esc(b.job)+'</span>');
 let ordinal=0;
 const date=v=>esc(v).replace(/^(\d{4})[.\/-](\d{1,2})$/,(_,y,m)=>y+'年'+m.padStart(2,'0')+'月');
 cv.sections.forEach((sec,i)=>{
  const first=sec.items.findIndex(it=>!it.hidden);
  if(sec.hidden||first<0)return;
  row(i+'-'+first,'headline',(s.icons?traits?icon(sec.type):'<img src="assets/'+sec.type+'.png" alt="">':'')+'<span>'+esc(sec.title)+'</span>');
  rows.at(-1).dataset.ordinal=String(++ordinal).padStart(2,'0');
  sec.items.forEach((it,j)=>{
   if(it.hidden)return;
   const k=i+'-'+j;
   const dates=[it.start,it.end].filter(Boolean).map(date).join('  - ');
   if(it.title||dates)row(k,'details first','<b>'+esc(it.title)+'</b><span>'+dates+'</span>');
   if(it.role||it.dept||it.city)row(k,'details','<div>'+esc([it.role,it.dept].filter(Boolean).join(' '))+'</div><span>'+esc(it.city)+'</span>');
   paragraphs(it.body,(html,n)=>row(k,it.extraGap&&n==='2.'?'line spaced':'line',html,n));
  });
 });
 pages.replaceChildren();
 const rail=171;
 function pageAt(index){
  if(pages.children[index])return pages.children[index].firstChild;
  const frame=document.createElement('div');
  frame.className='frame';
  const paper=document.createElement('article');
  paper.className='paper '+s.template+(traits?' themed '+traits:'');
  paper.style.cssText='padding:0 '+s.margin+'pt;font-size:'+s.size+'px;--lh:'+line+'pt;--head:'+Math.max(b.photo?70:40,87.6*r)+'pt;--color:'+s.color+';--rail:'+rail+'pt';
  paper.style.fontFamily=fonts[s.font];
  paper.style.setProperty('--gutter',s.margin+'pt');
  paper.style.setProperty('--headingHeight',21*r+'pt');
  if(s.template==='wave'||s.template==='center')paper.innerHTML='<img class="wave" src="assets/wave.png" alt="">';
  frame.append(paper);pages.append(frame);
  return paper;
 }
 const bottom=842-Math.max(16,s.top*.68);
 const has=(el,c)=>el?.classList.contains(c);
 // An oversized description can span pages. Split only at a measured line boundary.
 function split(el,limit){
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  const range=document.createRange(),base=el.getBoundingClientRect().top;
  let node;
  while(node=walker.nextNode()){
   let lo=0,hi=node.length;
   while(lo<hi){
    const mid=(lo+hi)>>1;range.setStart(node,mid);range.setEnd(node,mid+1);
    if((range.getBoundingClientRect().bottom-base)*.75>limit)hi=mid;else lo=mid+1;
   }
   if(lo<node.length){
    if(lo>0&&/[\uDC00-\uDFFF]/.test(node.data[lo]))lo--;
    const rest=el.cloneNode(false);rest.dataset.marker='';
    range.setStart(node,lo);range.setEnd(el,el.childNodes.length);
    rest.append(range.extractContents());return rest;
   }
  }
 }
 // Flow the narrow column first. Subsequent sheets regain their full width
 // as soon as all the sidebar content has been placed.
 function flow(items,side){
  let index=0,paper,y,left,right,heights;
  function begin(start,top){
   paper=pageAt(index++);
   if(side)paper.classList.add('withRail');
   const narrow=paper.classList.contains('withRail'),prevWidth=595-left-right;
   y=top;
   const outer=side?16:s.margin,inner=side?595-rail+16:rail+s.margin;
   left=narrow?inner:outer;right=outer;
   if(side!==traits.includes('right'))[left,right]=[right,left];
   if(start&&595-left-right===prevWidth)return;
   const pending=items.slice(start);
   for(const el of pending){
    el.classList.toggle('side',side);
    if(sidebar)el.style.width=(595-left-right)+'pt';
   }
   paper.append(...pending);
   const measured=pending.map(el=>el.getBoundingClientRect().height*.75);
   heights=start?heights.slice(0,start).concat(measured):measured;
  }
  begin(0,s.top);
  for(let i=0;i<items.length;i++){
   const el=items[i],heading=has(el,'headline');
   let h=heights[i],needed=h;
   if(heading||has(el,'first'))needed+=Math.min(heights[i+1]||0,2*line)+s.space+(heading&&has(items[i+1],'first')?line:0);
   if(has(el,'spaced'))y+=s.space;
   if(i&&y+needed>bottom){begin(i,s.top+(!traits&&heading?19.4*r:0));h=heights[i]}
   paper.append(el);el.style.position='absolute';el.style.left=left+'pt';el.style.right=right+'pt';el.style.top=y+'pt';
   if(has(el,'identity')&&/wash|banner/.test(traits)){
    paper.classList.add('hasBanner');
    paper.style.setProperty('--bannerHeight',(y+h-9)+'pt');
   }
   if(y+h>bottom&&has(el,'line')){
    const rest=split(el,bottom-y-1);
    if(rest&&el.textContent){
     paper.append(rest);items.splice(i+1,0,rest);heights.splice(i+1,0,rest.getBoundingClientRect().height*.75);
    }
   }
   y+=h+(has(el,'identity')?0:heading?(traits?5:2)*r:s.space);
   if(i>0&&has(items[i+1],'headline'))y+=(traits?6:1.75)*r;
  }
 }
 if(sidebar){
  const side=[],main=[];
  for(const row of rows){
   const section=cv.sections[row.dataset.id.split('-')[0]];
   (!section||section.type==='edu'||/技能|个人优势|个人简介|语言|证书|技术栈|研究方向|设计工具/.test(section.title)?side:main).push(row);
  }
  flow(side,true);
  if(main.length)flow(main,false);
 }else flow(rows,false);
 if(pages===viewer.firstElementChild){scale();updateTip()}
}
function render(){bar();sidebar();paint();document.title=cv.title}
function change(){save();render()}
function jump(k){
 active=k;sidebar();
 if(!k)return;
 const card=$('.card[data-id="'+k+'"]');
 if(card)editor.scrollTo({top:card.offsetTop-editor.offsetTop-65,behavior:'instant'});
 const el=$('.unit[data-id="'+k+'"]');
 if(el){
  const top=el.getBoundingClientRect().top;
  if(top<70||top>innerHeight-140)viewer.scrollBy({top:top-150,behavior:'smooth'});
 }
}
function dialog(title,body,submit,label='确定'){
 modal.innerHTML='<form><h3>'+esc(title)+'</h3>'+body+'<div class="actions">'+btn('cancel',submit?'取消':'关闭')+(submit?'<button class="primary">'+label+'</button>':'')+'</div></form>';
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();modal.close();submit?.($('#value')?.value.trim())};
 modal.showModal();$('#value')?.select?.();
}
function promptText(title,value,submit){
 dialog(title,'<input required id="value" value="'+esc(value)+'" maxlength="250">',v=>{if(v)submit(v)});
}
function confirmEdit(title,fn){dialog(title,'<p>操作后可通过左侧撤销按钮恢复。</p>',()=>{fn();active='';change()})}
function closeMenu(){popup.hidden=true;menu=''}
function range(k,title,min,max,step=1){
 return '<div class="row"><span>'+title+'</span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+cv.style[k]+'" data-setting="'+k+'" aria-label="'+title+'"><output>'+cv.style[k]+'</output></div>';
}
function showMenu(k,el){
 const s=cv.style,rect=el.getBoundingClientRect(),item=(a,t,ic)=>btn(a,t,ic,'menu');
 const content={
  line:'<h3>行距</h3>'+range('line','行高 (pt)',8,25,.5),
  space:'<h3>段间距</h3>'+range('space','段后 (pt)',0,12,.5),
  margin:'<h3>页边距</h3>'+range('margin','左右 (pt)',15,70)+range('top','上下 (pt)',15,70),
  color:'<h3>主题色</h3><div class="row">'+['#4183ff','#173d65','#2d887a','#cf5334','#794fac','#222222'].map(c=>'<button data-act="pick" data-v="'+c+'" aria-label="'+c+'" style="background:'+c+';height:30px;width:30px">'+(s.color===c?'✓':'')+'</button>').join('')+'<input type="color" aria-label="自定义颜色" data-setting="color" value="'+s.color+'"></div>',
  headings:'<h3>标题样式</h3><label><input type="checkbox" data-setting="icons" '+(s.icons?'checked':'')+'> 显示模块图标</label>'+item('color','调整标题颜色','edit'),
  manage:'<h3>模块管理</h3>'+cv.sections.map((sec,i)=>'<div class="row" data-section="'+i+'"><input type="checkbox" title="显示模块" data-show="'+i+'" '+(sec.hidden?'':'checked')+'><span>'+esc(sec.title)+'</span>'+small('sectionUp','up','上移')+small('sectionDown','down','下移')+small('renameSection','edit','重命名')+small('deleteSection','trash','删除')+'</div>').join('')+'<hr>'+item('addSection','添加自定义模块','plus'),
  backup:'<h3>本地备份</h3>'+item('export','导出 JSON 备份','download')+item('import','导入 JSON 备份','doc')+(current==='main'&&localOriginal()?item('restore','恢复原始简历','undo'):''),
  more:item('text','导出纯文本','download')+item('rename','修改文件名','edit')+item('backup','备份与恢复','work')+item('reset','恢复原始排版','undo')+item('history','版本历史','doc')+item('help','使用帮助','help')
 };
 menu=k;popup.innerHTML=content[k]+(['margin','line','space','color','templates','headings'].includes(k)?'<div class="actions">'+btn('reset','恢复原始排版')+'</div>':'');
 popup.hidden=false;
 popup.style.left=Math.max(4,Math.min(innerWidth-popup.offsetWidth-6,rect.left))+'px';
 popup.style.top=Math.max(4,Math.min(innerHeight-popup.offsetHeight-8,rect.bottom+8))+'px';
}
function move(list,i,delta){
 const j=i+delta;
 if(j<0||j>=list.length)return false;
 [list[i],list[j]]=[list[j],list[i]];return true;
}
function sortItems(i){
 const sec=cv.sections[i];
 dialog('调整'+sec.title+'顺序',sec.items.map((it,j)=>'<div class="row" data-id="'+i+'-'+j+'"><span class="spacer">'+esc(it.title||'第 '+(j+1)+' 段')+'</span>'+small('moveUp','up','上移')+small('moveDown','down','下移')+'</div>').join(''));
}
function plainResume(){
 return all('#pages .unit').map(node=>{
  const marker=node.dataset.marker;
  if(node.classList.contains('details'))return [...node.children].map(child=>child.innerText).filter(Boolean).join('    ');
  return (marker?marker+' ':'')+node.innerText;
 }).join('\n');
}
function reviewIssues(){
 const issues=[],b=cv.info;
 const add=(msg,id='info')=>issues.push({msg,id});
 if(!b.name.trim())add('请填写姓名');
 if(!b.job.trim())add('建议填写求职意向');
 if(!b.phone.trim()&&!b.email.trim())add('请填写手机号码或邮箱');
 if(b.email&&!/^\S+@\S+\.\S+$/.test(b.email.trim()))add('邮箱格式有误');
 if(b.phone&&!/^\+?[\d\s()-]+$/.test(b.phone)||b.phone&&b.phone.replace(/\D/g,'').length<7)add('请核对手机号码');
 function month(s){
  const m=s.trim().match(/^(\d{4})[.年\/-](\d{1,2})月?$/);
  return m&&+m[2]>=1&&+m[2]<=12?Number(m[1])*12+Number(m[2]):0;
 }
 cv.sections.forEach((sec,i)=>{
  if(sec.hidden)return;
  sec.items.forEach((it,j)=>{
   if(it.hidden)return;
   const name=it.title||sec.title+'第 '+(j+1)+' 段',id=i+'-'+j;
   if(sec.type!=='custom'&&!it.title.trim())add(name+' 缺少标题',id);
   if(!it.body.replace(/<[^>]*>|&nbsp;/g,'').trim())add(name+' 缺少详细描述',id);
   if((it.start&&!month(it.start))||(it.end&&it.end!=='至今'&&!month(it.end)))add(name+' 请核对年月格式',id);
   else if(it.start&&it.end&&it.end!=='至今'&&month(it.start)>month(it.end))add(name+' 开始时间晚于结束时间',id);
   else if(!!it.start!==!!it.end)add(name+' 起止时间不完整',id);
  });
 });
 all('#pages .paper').forEach((paper,i)=>{
  const out=all('.unit',paper).find(n=>n.offsetTop+n.offsetHeight>paper.offsetHeight+1||n.scrollWidth>n.clientWidth+2);
  if(out)add('第 '+(i+1)+' 页内容超出边界',out.dataset.id);
 });
 return issues;
}
function check(printing=false){
 const issues=reviewIssues();
 const rows=issues.map(o=>btn('locate',esc(o.msg)+icon('next'),'','issue','','data-v="'+o.id+'"')).join('');
 const info='<p>A4 · '+pages.children.length+' 页 · '+plainResume().replace(/\s/g,'').length+' 字符</p>';
 dialog(printing?'导出前检查':'简历检查',info+(rows||'<p class="complete">联系方式、日期和页面边界检查通过。</p>')+
 (printing?'<p>请在打印窗口选择「另存为 PDF」，纸张选 A4，缩放 100%，无边距并关闭页眉页脚。</p>':''),printing?printResume:null,'继续导出');
}
async function printResume(){
 const id=current;
 await document.fonts.ready;paint();
 await Promise.all(all('#pages img').map(im=>im.decode().catch(()=>{})));
 if(id!==current)return;
 recordPrint();window.print();
}
function fit(){
 if(pages.children.length===1)return toast('简历已在一页内');
 const before={...cv.style};
 for(const [size,line,space,top] of [[12,12,2,32],[11,11,1,25],[10,10,1,20],[9,9,0,15],[9,8.5,0,15],[8,8,0,15]]){
  Object.assign(cv.style,{size,line,space,top,margin:top});paint();
  if(pages.children.length===1){save();bar();return toast('已调整至一页，可撤销恢复')}
 }
 cv.style=before;paint();toast('内容较多，已保留原排版，请精简后重试');
}
// Keep snapshots away from the draft storage quota, including uploaded photos.
let versionsDB,autoTime=0,versionList=[];
function versionStore(){
 if(!versionsDB)versionsDB=new Promise((resolve,reject)=>{
  const request=indexedDB.open('resume-versions',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('versions');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
 return versionsDB;
}
async function versions(id,modify){
 const db=await versionStore();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('versions',modify?'readwrite':'readonly');
  const store=tx.objectStore('versions'),req=store.get(id);
  let result;
  req.onsuccess=()=>{
   result=req.result||[];
   if(modify){
    result=modify(result);
    if(result.length)store.put(result,id);else store.delete(id);
   }
  };
  tx.oncomplete=()=>resolve(result);
  tx.onabort=()=>reject(tx.error);
 });
}
function removeVersions(id){versions(id,()=>[]).catch(()=>toast('历史版本清理失败'))}
async function snapshot(name,data,automatic=false){
 const id=current;
 try{
  await versions(id,items=>{
   if(automatic&&items[0]?.data===data)return items;
   items.unshift({id:newId(),time:Date.now(),name,data,automatic});
   let autoCount=0;
   return items.filter(v=>!v.automatic||++autoCount<=8);
  });
  return true;
 }catch{toast('版本保存失败，请使用 JSON 备份');return false}
}
async function historyDialog(){
 const id=current;
 try{versionList=await versions(id)}catch{return dialog('版本历史','<p>无法访问此浏览器的版本库，请使用 JSON 备份。</p>')}
 if(id!==current)return;
 const rows=versionList.map((it,j)=>{
  const data=JSON.parse(it.data);
  const attr='data-v="'+j+'"';
  return '<div class="historyRow"><div>'+esc(it.name)+'<small>'+clockText(it.time)+' · '+esc(data.info.job||data.title)+'</small></div>'+btn('restoreVersion','恢复','','soft','',attr)+btn('removeVersion','','trash','small','删除版本',attr)+'</div>';
 }).join('');
 dialog('版本历史','<p>自动保留最近 8 个版本，命名版本可长期保留在此浏览器中。</p>'+btn('snapshot','保存当前版本','plus','outline')+rows);
}
function openVersion(v){
 const it=versionList[v];
 dialog('恢复「'+it.name+'」？','<p>恢复前会自动保留当前内容。</p>',async()=>{
  const id=current;
  if(!await snapshot('恢复前',last,true)||id!==current)return;
  cv=validate(JSON.parse(it.data));active='';change();
  if(!failed)toast('已恢复版本');
 },'恢复');
}
function deleteVersion(v){
 const target=versionList[v].id;
 dialog('删除此版本？','<p>当前简历保持不变，删除的版本无法恢复。</p>',async()=>{
  try{await versions(current,items=>items.filter(t=>t.id!==target));historyDialog()}
  catch{toast('删除版本失败')}
 },'删除');
}
function togglePreview(){
 preview=!preview;document.body.classList.toggle('preview',preview);bar();scale();
}
function format(cmd){
 const rich=$('.rich');rich.focus();
 function apply(value){
  document.execCommand(cmd,false,value);
  rich.dispatchEvent(new Event('input',{bubbles:true}));
 }
 if(cmd!=='createLink')return apply();
 const sel=getSelection();if(sel.isCollapsed)return toast('请先选择需要链接的文字');
 const range=sel.getRangeAt(0).cloneRange();
 promptText('输入网址','https://',url=>{
  if(!/^https?:\/\/\S+/i.test(url))return toast('请输入有效的 http 或 https 网址');
  rich.focus();sel.removeAllRanges();sel.addRange(range);apply(url);
 });
}
document.addEventListener('mousedown',e=>{if(e.target.closest('[data-act="format"]'))e.preventDefault()});
document.addEventListener('paste',e=>{
 if(e.target.closest('.rich')){
  e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));
 }
});
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-act]'),a=el?.dataset.act;
 if(e.target.closest('a')){if(e.target.closest('.rich'))e.preventDefault();return}
 const isPopup=popup.contains(e.target);
 if(!isPopup&&!el)closeMenu();
 if(!el){
  const unit=e.target.closest('.unit');
  if(unit){if(preview)togglePreview();jump(unit.dataset.id)}
  return;
 }
 const k=el.closest('[data-id]')?.dataset.id;
 const [i,j]=k?k.split('-').map(Number):[Number(el.closest('[data-section]')?.dataset.section)];
 const sec=cv.sections[i],v=el.dataset.v;
 if(a==='templates')return openPicker(cv.style.template);
 if(['color','headings','margin','space','line','manage','backup','more'].includes(a)){
  if(menu===a)return closeMenu();
  return showMenu(a,el);
 }
 if(!['sectionUp','sectionDown'].includes(a))closeMenu();
 switch(a){
  case 'library':return backToDesk();
  case 'home':editor.scrollTop=viewer.scrollTop=0;return jump('');
  case 'basic':return jump(active==='info'?'':'info');
  case 'toggle':return jump(active===k?'':k);
  case 'done':return jump('');
  case 'preview':return togglePreview();
  case 'format':return format(el.dataset.cmd);
  case 'fit':return fit();
  case 'check':return check();
  case 'undo':return historyStep(undo,redo);
  case 'redo':return historyStep(redo,undo);
  case 'history':return historyDialog();
  case 'snapshot':modal.close();return promptText('版本名称',cv.info.job||cv.title,async name=>{if(await snapshot(name,last))historyDialog()});
  case 'restoreVersion':modal.close();return openVersion(v);
  case 'removeVersion':modal.close();return deleteVersion(v);
  case 'locate':modal.close();if(preview)togglePreview();return jump(v);
  case 'cancel':return modal.close();
  case 'rename':return promptText('简历名称',cv.title,t=>{cv.title=t;change()});
  case 'renameSection':return promptText('模块名称',sec.title,t=>{sec.title=t;change()});
  case 'addSection':return promptText('添加模块','',t=>{cv.sections.push({title:t,type:'custom',items:[{title:'',body:''}]});change();if(preview)togglePreview();jump((cv.sections.length-1)+'-0')});
  case 'deleteSection':return confirmEdit('删除「'+sec.title+'」及全部经历？',()=>cv.sections.splice(i,1));
  case 'visibility':sec.items[j].hidden=!sec.items[j].hidden;return change();
  case 'delete':return confirmEdit('删除这段'+sec.title+'？',()=>sec.items.splice(j,1));
  case 'add':sec.items.push({title:'',body:''});save();jump(i+'-'+(sec.items.length-1));return paint();
  case 'duplicate':sec.items.splice(j+1,0,{...sec.items[j]});save();jump(i+'-'+(j+1));return paint();
  case 'sort':return sortItems(i);
  case 'moveUp':case 'moveDown':{
   const d=a==='moveUp'?-1:1;
   if(!move(sec.items,j,d))return;
   active='';change();return modal.open?sortItems(i):jump(i+'-'+(j+d));
  }
  case 'sectionUp':case 'sectionDown':
   if(move(cv.sections,i,a==='sectionUp'?-1:1)){active='';save();sidebar();paint();showMenu('manage',$('#bar [data-act="manage"]'))}
   return;
  case 'pick':cv.style.color=v;return change();
  case 'reset':cv.style={...defaults};return change();
  case 'restore':{
   const original=localOriginal();
   if(current==='main'&&original)return confirmEdit('恢复 PDF 原始内容和排版？',()=>cv=validate(original));
   return toast('没有本地原稿');
  }
  case 'photo':return $('#upload').click();
  case 'removePhoto':cv.info.photo='';return change();
  case 'import':return $('#backup').click();
  case 'export':{
   const link=document.createElement('a');
   link.href=URL.createObjectURL(new Blob([JSON.stringify(cv,null,2)],{type:'application/json'}));
   link.download=cv.title+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);return;
  }
  case 'print':await document.fonts.ready;paint();return check(true);
  case 'text':{
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([plainResume()],{type:'text/plain;charset=utf-8'}));
   a.download=cv.title+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return;
  }
  case 'help':return dialog('使用帮助','<p>点击左侧卡片或预览文字展开编辑，修改自动保存在当前浏览器。建议定期在「备份恢复」导出 JSON。</p><p>在「模块管理」中调整顺序和显隐。点击「导出 PDF」，在打印窗口选择「另存为 PDF」，使用 A4、100% 缩放、无边距并关闭页眉页脚。</p><p>编辑区外使用 ⌘ Z 或 Ctrl Z 撤销，按 Esc 退出预览。</p>');
 }
});
document.addEventListener('input',e=>{
 const el=e.target,field=el.dataset.key,setting=el.dataset.setting;
 if(setting){
  const v=el.type==='checkbox'?el.checked:typeof defaults[setting]==='number'?Number(el.value):el.value;
  cv.style[setting]=v;
  if(el.type==='range')el.nextElementSibling.textContent=v;
  if(setting==='color')$('.swatch').style.setProperty('--c',v);
  save(true);paint();return;
 }
 if(el.dataset.show!==undefined){
  cv.sections[el.dataset.show].hidden=!el.checked;active='';save();sidebar();paint();return;
 }
 if(!field&&!el.matches('.rich'))return;
 const card=el.closest('.card'),id=card.dataset.id,[i,j]=id.split('-');
 const it=id==='info'?cv.info:cv.sections[i].items[j];
 if(field)it[field]=el.value;else it.body=safeHTML(el.innerHTML);
 $('.summary',card).innerHTML=summary(id,it);save(true);paint();
});
$('#upload').onchange=async e=>{
 const input=e.target,file=input.files[0];input.value='';if(!file)return;
 try{
  const im=await createImageBitmap(file);
  const c=document.createElement('canvas');c.width=464;c.height=552;
  const scale=Math.max(c.width/im.width,c.height/im.height),w=im.width*scale,h=im.height*scale;
  const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
  ctx.drawImage(im,(c.width-w)/2,(c.height-h)/2,w,h);im.close();
  cv.info.photo=c.toDataURL('image/jpeg',.93);change();
 }catch{toast('无法读取照片，请使用 JPG 或 PNG 图片')}
};
$('#backup').onchange=async e=>{
 const input=e.target,file=input.files[0];input.value='';if(!file)return;
 try{
  const data=validate(JSON.parse(await file.text()));
  confirmEdit('用备份替换当前简历？',()=>cv=data);
 }catch{toast('备份格式无效，请选择本工具导出的 JSON 文件')}
};
document.addEventListener('keydown',e=>{
 if(picker.open||modal.open||document.body.classList.contains('desk'))return;
 if(e.key==='Escape'){if(menu)closeMenu();else if(preview)togglePreview();else jump('')}
 if(e.key==='Enter'&&e.target.matches('.entry'))e.target.click();
 if(e.target.closest('input,select,.rich'))return;
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault();if(e.shiftKey)historyStep(redo,undo);else historyStep(undo,redo);
 }
});
window.addEventListener('resize',scale);

// Local document collection. The original storage key remains the primary draft.
const desk=$('#dashboard'),indexKey=key+'-library';
const docKey=id=>id==='main'?key:key+'-document-'+id;
const newId=()=>crypto.randomUUID();
const emptyIndex=()=>({docs:[],favorites:[],prints:[]});
let catalog=emptyIndex(),current='',tab='list';
function loadCatalog(){
 try{
  const cached=localStorage.getItem(indexKey);
  catalog=cached?JSON.parse(cached):emptyIndex();
  if(localStorage.getItem(key)){
   if(!cached)catalog.docs.push({id:'main',updated:Date.now()});
  }else catalog.docs=catalog.docs.filter(doc=>doc.id!=='main');
  if(cached)return;
  const copies=JSON.parse(localStorage.getItem(key+'-copies')||'[]');
  for(const [i,copy] of copies.entries()){
   const id='legacy-'+i;
   localStorage.setItem(docKey(id),JSON.stringify(validate(copy)));
   catalog.docs.push({id,updated:Date.now()-i-1});
  }
  writeIndex();
 }catch{toast('无法读取本地简历库，请检查浏览器存储')}
}
function writeIndex(){
 localStorage.setItem(indexKey,JSON.stringify(catalog));
}
function commit(){
 try{writeIndex();return true}
 catch{loadCatalog();toast('保存失败，请检查浏览器存储空间');return false}
}
function storeDraft(){
 const entry=catalog.docs.find(d=>d.id===current);
 if(!entry||entry.deleted)throw Error();
 localStorage.setItem(docKey(current),last);
 entry.updated=Date.now();writeIndex();
}
function readDoc(id){
 const value=localStorage.getItem(docKey(id));
 if(!value)throw Error('未找到简历');
 return validate(JSON.parse(value));
}
function recordPrint(){
 catalog.prints.unshift({id:current,title:cv.title,time:Date.now()});
 catalog.prints.length=Math.min(catalog.prints.length,30);commit();
}
const activeDocs=()=>catalog.docs.filter(d=>!d.deleted).sort((a,b)=>b.updated-a.updated);
const clockText=time=>new Date(time).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
icons.clock='M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6h5';

icons.star='M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z';
icons.copy='M8 8h13v13H8zM4 16H3V3h13v1';
const action=(a,label,id='',cls='',ic='',tip='')=>'<button type="button" data-desk="'+a+'" data-ref="'+esc(id)+'" class="'+cls+'" '+(tip?'title="'+esc(tip)+'" aria-label="'+esc(tip)+'"':'')+'>'+icon(ic)+label+'</button>';
const tabs={list:'我的简历',gallery:'简历模板',favorites:'收藏模板',trash:'回收站'};
icons.search='M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6';
icons.next='M9 5l7 7-7 7';
icons.hide='M2 2l20 20M9 5q8-2 13 7l-3 4M5 8l-3 4q6 10 15 6M9 10q-1 5 5 5';
let query='',order='updated',selectedId='',sheetNumber=0;
function masthead(){
 const links=Object.entries(tabs).filter(([id])=>id!=='favorites').map(([id,t])=>action(id,t,'',(tab==='favorites'?'gallery':tab)===id?'selected':'')).join('');
 return '<div class="mast"><div class="wrap">'+action('list','<i>'+icon('doc')+'</i>简历工作台','','brand')+
 '<div class="mastLinks">'+links+'</div><div class="mastEnd">'+action('prints','导出记录','','','clock')+action('backupAll','全部备份','','','download')+action('help','','','', 'help','使用帮助')+'</div></div></div>';
}
function deskBar(){
 const gallery=['gallery','favorites'].includes(tab);
 const tools=gallery?action(tab==='gallery'?'favorites':'gallery',tab==='gallery'?'收藏模板':'全部模板','','gray','star'):
 tab==='list'?action('bring','导入简历','','gray','doc')+action('create','新建简历','','primary','plus'):'';
 const count=tab==='list'?activeDocs().length:tab==='trash'?catalog.docs.filter(d=>d.deleted).length:0;
 return '<div class="deskBar"><h1>'+tabs[tab]+(count===null?'':'<small>'+count+'</small>')+'</h1><div class="deskTools">'+tools+'</div></div>';
}
function filters(){
 return '<div class="filters"><label>'+icon('search')+'<input type="search" id="findDocs" value="'+esc(query)+'" placeholder="搜索简历、岗位、公司或项目" aria-label="搜索简历"></label><select id="order" aria-label="简历排序">'+
 Object.entries({updated:tab==='trash'?'最近删除':'最近编辑',title:'名称顺序',oldest:'时间最早'}).map(([v,t])=>'<option value="'+v+'" '+(order===v?'selected':'')+'>'+t+'</option>').join('')+'</select></div>';
}
const miniObserver=new ResizeObserver(entries=>{
 for(const {target,contentRect} of entries)target.style.setProperty('--mini',contentRect.width/(595*4/3));
});
function renderMini(target,data,full=false){
 const mini=$('.mini',target);
 layoutDocument(data,mini);
 const total=mini.children.length;
 const paper=$('.paper',mini.children[full?Math.min(sheetNumber,total-1):0]);
 mini.replaceChildren(paper);
 if(!data.info.name&&!data.sections.some(s=>s.items.length))mini.insertAdjacentHTML('beforeend','<div class="emptyForm">点击填写简历</div>');
 miniObserver.observe(target);
 return total;
}
const picker=$('#picker');
const groups=['全部','校招','实习','社招','互联网','商务','学术','设计','双栏'];
let category='全部',keyword='',picked;
const layoutName=d=>d.traits.includes('left')?'左双栏':d.traits.includes('right')?'右双栏':d.traits.includes('track')?'时间轴':d.traits.includes('middle')?'居中单栏':'单栏';
function matchingDesigns(group,term,stars){
 const words=term.trim().toLowerCase().split(/\s+/);
 return Object.keys(designs).filter(id=>{
  const d=designs[id];
  if(stars&&!catalog.favorites.includes(id))return false;
  if(group!=='全部'&&!d.groups.includes(group)&&!layoutName(d).includes(group))return false;
  const desc=[d.name,id,...d.groups,layoutName(d),d.keywords,...d.outline].join(' ').toLowerCase();
  return words.every(w=>desc.includes(w));
 });
}
function galleryTools(){
 return '<div class="galleryTools"><div class="categories">'+groups.map(g=>action('filter',g,g,g===category?'chosen':'')).join('')+'</div>'+
 '<div class="filters"><label>'+icon('search')+'<input type="search" id="templateSearch" placeholder="搜索岗位、行业、版式" aria-label="搜索模板" value="'+esc(keyword)+'"></label>'+
 '<span class="sampleNote">虚构人物示例</span></div></div>';
}
const lazyCards=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting||!target.isConnected)continue;
  lazyCards.unobserve(target);
  const id=target.dataset.ref;
  renderMini(target,{...templateExample,style:templateStyle(id)});
 }
},{root:desk,rootMargin:'500px'});
function templateCard(id){
 const saved=catalog.favorites.includes(id),box=document.createElement('div'),d=designs[id];
 box.className='templateCard';
 box.innerHTML='<div class="thumb" data-desk="try" data-ref="'+id+'"><div class="mini" inert aria-hidden="true"></div><span class="enlarge">'+icon('eye')+'放大预览</span></div>'+
 '<div class="tileFooter"><strong>'+templates[id]+'</strong>'+action('star','',id,saved?'starred':'','star',saved?'取消收藏':'收藏此模板')+action('try','试用',id,'gray')+'</div>'+
 '<div class="tileMeta">'+[layoutName(d),...d.groups].join(' · ')+'</div>';
 $('.deskGrid',desk).append(box);lazyCards.observe($('.thumb',box));
}
function drawGallery(grid){
 const ids=matchingDesigns(category,keyword,tab==='favorites');
 $('.deskBar small',desk).textContent=ids.length;
 for(const id of ids)templateCard(id);
 if(!ids.length)grid.innerHTML='<div class="deskEmpty">'+(keyword||category!=='全部'?icon('search')+'没有匹配的模板'+action('resetFilters','清空筛选','','gray'):icon('star')+'还没有收藏的模板'+action('gallery','浏览模板','','gray'))+'</div>';
}
function fitPicker(){
 const sheets=$('.trySheets',picker);
 if(!sheets||!picker.open)return;
 const w=Math.min(sheets.clientWidth,595*4/3);
 for(const frame of sheets.children){
  frame.style.width=w+'px';frame.style.height=w*842/595+'px';
  frame.firstChild.style.transform='scale('+w/(595*4/3)+')';
 }
}
const fitObserver=new ResizeObserver(fitPicker);
function pickerList(){
 const word=$('#pickSearch').value;
 const ids=matchingDesigns(current?'全部':category,word,!current&&tab==='favorites');
 $('.pickList',picker).innerHTML=ids.map(id=>'<button data-pick="'+id+'" aria-pressed="'+(picked===id)+'" style="--swatch:'+designs[id].color+'"><i></i>'+templates[id]+'</button>').join('')||'<p>没有匹配的模板</p>';
}
function pickerStyle(){
 return $('#keepStyle')?.checked?{...cv.style,template:picked}:templateStyle(picked,current?cv.style:undefined);
}
function previewDesign(id){
 picked=id;
 const d=designs[id];
 const sheets=$('.trySheets',picker);
 for(const button of all('[data-pick]',picker))button.setAttribute('aria-pressed',button.dataset.pick===id);
 const source=current?cv:templateExample;
 layoutDocument({...source,style:pickerStyle()},sheets);
 fitPicker();
 $('.tryScroll',picker).scrollTop=0;
 $('#pickTitle').textContent=d.name;
 $('#pickMeta').textContent=layoutName(d)+' · '+(current?'当前简历':'虚构示例')+' · '+sheets.childElementCount+' 页';
 $('#outlineHint').textContent=current?'仅应用版式，保留你的简历内容。':'空白模板包含 '+d.outline.join('、');
}
function openPicker(id){
 closeMenu();
 picker.innerHTML='<div class="pickHeader"><strong id="pickTitle"></strong><span id="pickMeta"></span><button data-choice="close" aria-label="关闭模板预览">×</button></div>'+
 '<div class="pickBody"><div class="pickSide"><input id="pickSearch" type="search" placeholder="搜索模板" aria-label="查找模板"><div class="pickList"></div></div>'+
 '<div class="tryScroll"><div class="trySheets" inert></div></div></div>'+
 '<div class="pickFooter"><div id="outlineHint"></div>'+(current?'<label><input type="checkbox" id="keepStyle">保留当前字体、颜色和间距</label><button class="primary" data-choice="apply">应用到当前简历</button>':
 '<button class="gray" data-choice="blank">新建空白简历</button>'+(activeDocs().length?'<button class="primary" data-choice="copy">套用到已有简历</button>':''))+'</div>';
 picked=id;if(!current)$('#pickSearch').value=keyword;pickerList();
 picker.showModal();
 previewDesign(id);
 fitObserver.observe($('.trySheets',picker));
 $('[aria-pressed=true]',picker)?.scrollIntoView({block:'nearest',inline:'nearest'});
}
picker.addEventListener('close',()=>{fitObserver.disconnect();picker.replaceChildren()});
picker.addEventListener('input',e=>{
 if(e.target.id==='pickSearch')pickerList();
 if(e.target.id==='keepStyle')previewDesign(picked);
});
picker.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(b.dataset.pick)return previewDesign(b.dataset.pick);
 const style=pickerStyle();
 picker.close();
 if(b.dataset.choice==='apply'){cv.style=style;change();viewer.scrollTop=0;toast('已应用「'+templates[picked]+'」，可撤销')}
 if(b.dataset.choice==='blank')createDoc(picked);
 if(b.dataset.choice==='copy')chooseCopySource(picked);
});
function chooseCopySource(id){
 const options=activeDocs().flatMap(doc=>{
  try{return ['<option value="'+esc(doc.id)+'">'+esc(readDoc(doc.id).title)+'</option>']}catch{return []}
 });
 if(!options.length)return toast('没有可用的本地简历');
 dialog('套用「'+templates[id]+'」','<p>选择本地简历生成副本，原件保持不变。</p><select id="value" class="gray" aria-label="选择本地简历">'+options.join('')+'</select>',source=>{
  try{
   const data=readDoc(source);
   appendDocs([{...data,style:templateStyle(id,data.style),title:data.title+' · '+templates[id]}],true);
  }catch{toast('无法读取这份本地简历')}
 },'生成副本');
}
function matches(data){
 const content=[data.title,...Object.entries(data.info).filter(([k])=>k!=='photo').map(([,v])=>v)];
 data.sections.forEach(s=>{
  content.push(s.title);
  s.items.forEach(it=>content.push(it.title,it.role,it.dept,it.city,it.body.replace(/<[^>]*>/g,'')));
 });
 const index=content.join(' ').toLowerCase();
 return query.toLowerCase().trim().split(/\s+/).every(t=>index.includes(t));
}
function docRow(entry,data){
 const {id,updated,deleted,pinned}=entry;
 const box=document.createElement('div');
 box.className='docRow'+(id===selectedId?' chosen':'');box.dataset.doc=id;
 const controls=deleted?action('recover','恢复',id,'','undo')+action('purge','彻底删除',id,'','trash'):
 action('edit','编辑',id,'','edit')+action('copy','复制',id,'','copy')+action('download','导出',id,'','download')+
 '<span class="spacer"></span>'+action('options','',id,'','more','简历操作');
 box.innerHTML='<div class="rowTop">'+action('select',esc(data.title),id,'rowTitle','',data.title)+
 (deleted?'':action('pin','',id,pinned?'starred':'','star',pinned?'取消置顶':'置顶简历'))+'</div>'+
 '<div class="rowMeta">'+[data.info.job||'未填写求职意向',templates[data.style.template],(deleted?'删除于 ':'编辑于 ')+clockText(deleted||updated)].map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><div class="rowTools">'+controls+'</div>';
 $('.docList',desk).append(box);
}
function showPaper(){
 const host=$('.inspect',desk);
 if(!host)return;
 host.hidden=!selectedId;
 if(!selectedId){host.replaceChildren();return}
 const data=readDoc(selectedId);
 const old=$('.thumb',host);if(old)miniObserver.unobserve(old);
 host.innerHTML='<div class="inspectBar"><strong>简历预览</strong><div class="pager">'+action('previous','','','', 'back','上一页')+'<span></span>'+action('next','','','', 'next','下一页')+'</div>'+
 (tab==='trash'?'':action('preview','全屏预览',selectedId,'','eye'))+'</div><div class="thumb"><div class="mini" inert aria-hidden="true"></div></div>';
 const thumb=$('.thumb',host);
 if(tab!=='trash'){thumb.dataset.desk='edit';thumb.dataset.ref=selectedId;thumb.title='编辑简历'}
 const total=renderMini(thumb,data,true);
 $('.pager span',host).textContent=(sheetNumber+1)+' / '+total;
 $('[data-desk="previous"]',host).disabled=sheetNumber===0;
 $('[data-desk="next"]',host).disabled=sheetNumber>=total-1;
}
function drawTiles(){
 const grid=$('.deskGrid',desk);
 if(!grid)return;
 miniObserver.disconnect();lazyCards.disconnect();grid.replaceChildren();
 if(['gallery','favorites'].includes(tab))return drawGallery(grid);
 const rows=[];
 for(const entry of catalog.docs.filter(d=>!!d.deleted===(tab==='trash'))){
  try{const data=readDoc(entry.id);if(matches(data))rows.push({entry,data})}
  catch{toast('有简历无法读取，请检查备份')}
 }
 const stamp=d=>d.deleted||d.updated;
 rows.sort((a,b)=>Number(!!b.entry.pinned)-Number(!!a.entry.pinned)||(order==='title'?a.data.title.localeCompare(b.data.title,'zh-CN'):(order==='updated'?1:-1)*(stamp(b.entry)-stamp(a.entry))));
 if(!rows.some(r=>r.entry.id===selectedId))selectedId=rows[0]?.entry.id||'';
 sheetNumber=0;
 grid.innerHTML='<div class="docList"></div><div class="inspect"></div>';
 for(const {entry,data} of rows)docRow(entry,data);
 if(!rows.length){
  grid.innerHTML='<div class="deskEmpty">'+icon(query?'search':'doc')+(query?'没有找到相关简历':tab==='trash'?'回收站为空':'还没有简历')+
  (query?action('clear','清空搜索','','gray'):tab==='trash'?action('list','返回我的简历','','gray'):action('create','新建第一份简历','','primary'))+'</div>';
 }else showPaper();
}
function showDesk(){
 miniObserver.disconnect();document.body.className='desk';preview=false;current='';active='';
 editor.replaceChildren();pages.replaceChildren();
 const gallery=tab==='gallery'||tab==='favorites';
 document.title=tabs[tab]+' · 简历工作台';
 desk.innerHTML=masthead()+'<div class="wrap deskBody">'+deskBar()+(gallery?galleryTools():filters())+'<div class="deskGrid '+(gallery?'templatesGrid':'')+'"></div></div>';
 drawTiles();desk.scrollTop=0;
}
desk.addEventListener('input',e=>{if(e.target.id==='templateSearch'){keyword=e.target.value;drawTiles()}else if(e.target.id==='findDocs'){query=e.target.value;drawTiles()}});
desk.addEventListener('change',e=>{if(e.target.id==='order'){order=e.target.value;drawTiles()}});
desk.addEventListener('click',e=>{
 const row=e.target.closest('.docRow');
 if(row&&!e.target.closest('button'))selectRow(row.dataset.doc);
});
function selectRow(id){
 selectedId=id;sheetNumber=0;
 for(const row of all('.docRow',desk))row.classList.toggle('chosen',row.dataset.doc===id);
 showPaper();
}
function visit(hash){
 if(location.hash===hash)return route();
 location.hash=hash;
}
function backToDesk(){
 if(failed)return dialog('当前简历尚未保存','<p>请先用「备份恢复」导出当前 JSON。返回后会丢失未保存的更改。</p>',()=>visit('#/list'),'仍然返回');
 visit('#/list');
}
function route(){
 closeMenu();modal.close();picker.close();lazyCards.disconnect();loadCatalog();
 const [,view,id,mode]=location.hash.split('/');
 if(view!=='edit'||!activeDocs().some(d=>d.id===id)){
  if(tab!==view||current){query=keyword='';category='全部'}
  tab=Object.hasOwn(tabs,view)?view:'list';
  return showDesk();
 }
 try{cv=readDoc(id)}catch{toast('未找到该简历');return visit('#/list')}
 current=id;autoTime=0;selectedId=id;active='';last=JSON.stringify(cv);lastEdit=0;undo.length=redo.length=0;failed=false;
 preview=mode==='preview';document.body.className=preview?'preview':'';
 miniObserver.disconnect();desk.replaceChildren();render();editor.scrollTop=viewer.scrollTop=0;
 if(mode==='basic')jump('info');

 if(mode==='print'){
  history.replaceState(null,'','#/edit/'+id);
  $('#bar [data-act="print"]').click();
 }
}
function openDoc(id,mode=''){visit('#/edit/'+id+(mode?'/'+mode:''))}
function appendDocs(list,open=false){
 const ids=[];
 try{
  for(const value of list){
   const data=validate(value),id=newId();
   localStorage.setItem(docKey(id),JSON.stringify(data));ids.push(id);
   catalog.docs.unshift({id,updated:Date.now()});
  }
  writeIndex();
 }catch{
  ids.forEach(id=>localStorage.removeItem(docKey(id)));loadCatalog();
  return toast('导入失败，请检查文件格式或浏览器存储空间');
 }
 query='';selectedId=ids[0];
 if(open)openDoc(ids[0],list[0].info.name?'':'basic');else visit('#/list');
}
function createDoc(template='wave'){
 promptText('新建简历','我的简历',title=>{
  const data={title,info:{},style:templateStyle(template),sections:blankSections(template)};
  appendDocs([data],true);
 });
}
function downloadData(data,name){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function printHistory(){
 const records=catalog.prints.map(p=>{
  const doc=activeDocs().some(d=>d.id===p.id);
  return '<div class="historyRow"><div>'+esc(p.title)+'<small>'+clockText(p.time)+'</small></div>'+(doc?action('download','再次导出',p.id,'soft'):'已移除')+'</div>';
 });
 dialog('导出记录',records.length?'<p>显示最近打开的打印任务，再次导出会使用当前版本。</p>'+records.join(''):'<p>暂无下载记录</p>');
}
function moreOptions(id){
 const data=readDoc(id);
 dialog(data.title,[['edit','编辑简历','edit'],['rename','重命名','doc'],['copy','复制简历','copy'],['preview','预览简历','eye'],['download','下载 PDF','download'],['export','导出 JSON','work'],['remove','移至回收站','trash']].map(([k,t,ic])=>action(k,t,id,'menu',ic)).join(''));
}
function setDeleted(entry,deleted){
 entry.deleted=deleted?Date.now():0;
 if(commit()){showDesk();toast(deleted?'已移至回收站':'简历已恢复')}
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-desk]');if(!el)return;
 const {desk:a,ref:id}=el.dataset;
 modal.close();
 const entry=catalog.docs.find(d=>d.id===id);
 if(Object.hasOwn(tabs,a)||a==='gallery')return visit('#/'+a);
 switch(a){
  case 'help':return dialog('使用帮助','<p>点击简历名称可切换预览，点星标可置顶。复制简历后可以为不同岗位调整经历。</p><p>简历和历史版本保存在当前浏览器。清理数据前请先用「全部备份」导出在用简历。</p>');
  case 'clear':query='';$('#findDocs').value='';return drawTiles();
  case 'select':return selectRow(id);
  case 'previous':case 'next':sheetNumber+=a==='previous'?-1:1;return showPaper();
  case 'pin':entry.pinned=!entry.pinned;commit();return drawTiles();
  case 'create':return dialog('新建简历','<div class="deskChoice">'+action('use','空白简历','wave','primary','plus')+action('gallery','从模板创建','','outline','template')+'</div>'+action('bring','导入已有简历','','menu','doc'));
  case 'use':return createDoc(id);
  case 'try':return openPicker(id);
  case 'filter':
   category=id;
   for(const b of all('.categories button',desk))b.classList.toggle('chosen',b===el);
   return drawTiles();
  case 'resetFilters':category='全部';keyword='';return showDesk();
  case 'edit':case 'preview':case 'basic':return openDoc(id,a==='edit'?'':a);
  case 'download':return openDoc(id,'print');
  case 'prints':return printHistory();
  case 'copy':{
   const data=readDoc(id);return promptText('复制简历',data.title+' 副本',title=>appendDocs([{...data,title}]));
  }
  case 'rename':return promptText('重命名简历',readDoc(id).title,title=>{
   try{localStorage.setItem(docKey(id),JSON.stringify({...readDoc(id),title}));entry.updated=Date.now();commit();drawTiles()}
   catch{toast('重命名失败，请检查存储空间')}
  });
  case 'options':return moreOptions(id);
  case 'star':{
   const list=catalog.favorites;
   if(list.includes(id))list.splice(list.indexOf(id),1);else list.push(id);
   if(commit()){drawTiles();toast(list.includes(id)?'模板已收藏':'已取消收藏')}return;
  }
  case 'remove':return dialog('将「'+readDoc(id).title+'」移至回收站？','<p>之后可以在回收站恢复。</p>',()=>setDeleted(entry,true),'移至回收站');
  case 'recover':return setDeleted(entry,false);
  case 'purge':return dialog('彻底删除「'+readDoc(id).title+'」？','<p>删除后无法恢复。</p>',()=>{
   catalog.docs=catalog.docs.filter(d=>d.id!==id);
   catalog.prints=catalog.prints.filter(d=>d.id!==id);
   if(commit()){localStorage.removeItem(docKey(id));if(id==='main')localStorage.removeItem(originalKey);removeVersions(id);showDesk()}
  },'彻底删除');
  case 'export':return downloadData(readDoc(id),readDoc(id).title);
  case 'backupAll':{
   const data=activeDocs().map(d=>readDoc(d.id));
   if(!data.length)return toast('暂无简历可备份');
   return downloadData({documents:data},'我的简历备份');
  }
  case 'bring':return dialog('导入简历','<p>选择本工具导出的 JSON 备份，或将 TXT、Markdown 文件作为纯文本导入新简历。已有简历会保留。</p>',()=>$('#bring').click(),'选择文件');
 }
});
$('#bring').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  const text=await file.text();
  if(/\.json$/i.test(file.name)){
   const data=JSON.parse(text);
   const docs=data.documents||[data];
   if(!Array.isArray(docs)||!docs.length)throw Error();
   appendDocs(docs);return;
  }
  if(!/\.(txt|md)$/i.test(file.name)||!text.trim())throw Error();
  const data=fresh();data.title=file.name.replace(/\.[^.]+$/,'');data.info={};
  data.sections=[{title:'个人简历',type:'custom',items:[{title:'',body:text.split(/\r?\n/).map(s=>'<p>'+esc(s)+'</p>').join('')}]}];
  appendDocs([data],true);
 }catch{toast('文件不可读，请选择本工具的 JSON 备份或纯文本文件')}
};
window.addEventListener('hashchange',route);
window.addEventListener('storage',e=>{
 if(e.key===indexKey){
  loadCatalog();
  if(!current&&!modal.open&&!picker.open)showDesk();
 }
});
route();
Promise.all([document.fonts.load('12px Resume'),document.fonts.load('bold 12px Resume')]).then(()=>{
 if(current)paint();else drawTiles();
 if(picker.open)previewDesign(picked);
});
