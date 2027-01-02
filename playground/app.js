import { contrastRatio, hexToRgb, rgbToHex } from '../src/index.js';
import { DEFAULT, PRESETS, ROLES, normalise, encodeState, decodeState, derive } from './model.js';
import { BRIEF_KEY, DEFAULT_BRIEF, normaliseBrief, createBrandBoard, exportBrandBoard, BRAND_BOARD_CSS } from './brand.js';

import { EXPORT_PRESETS, canExport, exportFileName, paintArtboard, printPlan } from './artboard.js';

import { PROJECTS_KEY, MAX_BACKUP_BYTES, createProject, encodeProject, decodeProject, readProjects, addProject, removeProject } from './projects.js';

const $ = (id) => document.getElementById(id);
const words={
  en:{nav:'Workspace navigation',skip:'Skip to workspace',eyebrow:'OPEN SOURCE · DESIGN WORKSPACE',title:'Build a design system. Make it yours.',intro:'Shape your palette, test contrast and generate reusable tokens in one workspace.',reset:'Reset workspace',controls:'System controls',presets:'Presets',studio:'Studio',editorial:'Editorial',mono:'Mono',palette:'Palette',primary:'Primary',accent:'Accent',surface:'Surface',ink:'Ink',scales:'Scales',base:'Base type size',ratio:'Type ratio',spacing:'Spacing unit',direction:'Preview direction',sampleBrand:'FORM / STUDIO',live:'LIVE PREVIEW',previewTitle:'Clarity in every detail.',previewText:'A visual language built from colour, type, rhythm and space.',sampleAction:'Explore the system',previewNote:'Live application of your tokens',ramp:'Colour ramp',rampNote:'Primary → surface · sRGB',contrast:'Contrast checks',pair:'Pair',contrastRatio:'Ratio',contrastNote:'AA and AAA use normal text thresholds (4.5:1 and 7:1). This is not a complete accessibility audit.',pass:'Pass',fail:'Fail',pairs:'AA pairs passed',typeScale:'Typography',spaceScale:'Spacing',fluid:'Fluid CSS size',export:'Export design tokens',json:'Download JSON',css:'Download CSS',copy:'Copy CSS',share:'Share workspace',privacy:'Changes are saved in this browser when available. Shared links contain your settings, not personal data.',shareLabel:'Shareable link',license:'MIT Licence',copied:'Copied to clipboard.',copyFailed:'Clipboard unavailable. You can download the CSS instead.',shared:'Shareable link copied.',shareFailed:'Copy the selected link to share your settings.',downloaded:'Download requested.',invalidHex:'Enter a valid #RGB or #RRGGBB colour.',resetDone:'Workspace reset.',typeSample:'Aa',choose:'Choose colour',hex:'Hex value'},
  ar:{nav:'التنقل في مساحة العمل',skip:'انتقل إلى مساحة العمل',eyebrow:'مفتوح المصدر · مساحة عمل التصميم',title:'ابنِ نظام تصميم. واجعله نظامك الخاص.',intro:'أنشئ لوحة ألوانك واختبر التباين وصدّر رموز التصميم القابلة لإعادة الاستخدام في مساحة واحدة.',reset:'إعادة الضبط',controls:'إعدادات النظام',presets:'قوالب جاهزة',studio:'استوديو',editorial:'تحريري',mono:'أحادي',palette:'لوحة الألوان',primary:'الأساسي',accent:'التمييز',surface:'الخلفية',ink:'النص',scales:'المقاييس',base:'حجم الخط الأساسي',ratio:'نسبة الخط',spacing:'وحدة المسافات',direction:'اتجاه المعاينة',sampleBrand:'فورم / استوديو',live:'معاينة مباشرة',previewTitle:'وضوح في كل تفصيل.',previewText:'لغة بصرية تتشكل من اللون والخط والإيقاع والمساحات.',sampleAction:'استكشف النظام',previewNote:'تطبيق مباشر لرموز التصميم',ramp:'تدرج الألوان',rampNote:'الأساسي ← الخلفية · sRGB',contrast:'اختبار التباين',pair:'زوج الألوان',contrastRatio:'النسبة',contrastNote:'تعتمد AA وAAA على حدود النص العادي (4.5:1 و7:1). لا يمثل ذلك تدقيقاً شاملاً لإمكانية الوصول.',pass:'ناجح',fail:'غير ناجح',pairs:'أزواج اجتازت AA',typeScale:'مقياس الخطوط',spaceScale:'مقياس المسافات',fluid:'حجم خط مرن CSS',export:'تصدير رموز التصميم',json:'تنزيل JSON',css:'تنزيل CSS',copy:'نسخ CSS',share:'مشاركة مساحة العمل',privacy:'تُحفظ التغييرات في هذا المتصفح عند إتاحة التخزين المحلي. تحتوي روابط المشاركة على الإعدادات لا البيانات الشخصية.',shareLabel:'رابط المشاركة',license:'ترخيص MIT',copied:'تم النسخ إلى الحافظة.',copyFailed:'الحافظة غير متاحة. يمكنك تنزيل CSS بدلاً من ذلك.',shared:'تم نسخ رابط المشاركة.',shareFailed:'انسخ الرابط المحدد لمشاركة إعداداتك.',downloaded:'تم طلب تنزيل الملف.',invalidHex:'أدخل لوناً صحيحاً بصيغة #RGB أو #RRGGBB.',resetDone:'تمت إعادة ضبط مساحة العمل.',typeSample:'أب',choose:'اختر لون',hex:'قيمة اللون'}
};
Object.assign(words.en,{gridTitle:'Layout grid builder',gridNote:'Equal-width columns · px',gridWidth:'Artboard width',gridColumns:'Columns',gridMargin:'Margin',gridGutter:'Gutter',columnWidth:'Column width',contentWidth:'Content width',gridLimit:'Margins and gutters are limited to keep every column usable.',copyGrid:'Copy grid CSS',canvasTitle:'Artboard size calculator',canvasNote:'Pixel dimensions',aspect:'Aspect ratio',canvasWidth:'Width (px)',canvasSize:'Output dimensions',rounding:'Height is rounded to the nearest pixel.',copyDimensions:'Copy dimensions',layoutCopied:'Copied to clipboard.',layoutCopyFailed:'Clipboard unavailable. The layout values are included in token exports.'});
Object.assign(words.ar,{gridTitle:'منشئ شبكات التصميم',gridNote:'أعمدة متساوية العرض · px',gridWidth:'عرض لوحة التصميم',gridColumns:'الأعمدة',gridMargin:'الهامش',gridGutter:'الفراغ بين الأعمدة',columnWidth:'عرض العمود',contentWidth:'عرض المحتوى',gridLimit:'تُضبط الهوامش والفراغات للحفاظ على عرض مناسب لكل عمود.',copyGrid:'نسخ CSS للشبكة',canvasTitle:'حاسبة أبعاد التصميم',canvasNote:'الأبعاد بالبكسل',aspect:'نسبة الأبعاد',canvasWidth:'العرض (px)',canvasSize:'الأبعاد الناتجة',rounding:'يُقرّب الارتفاع إلى أقرب بكسل.',copyDimensions:'نسخ الأبعاد',layoutCopied:'تم النسخ إلى الحافظة.',layoutCopyFailed:'الحافظة غير متاحة. تتضمن ملفات رموز التصميم قيم الشبكة والأبعاد.'});
Object.assign(words.en,{byStudio:'A project by DAWA STUDIO',founder:'Created by Mohamed Dawa.',freeCore:'A free, open-source creative workspace for designers.',studioSite:'Studio website',portfolio:'Design portfolio',shareStudio:'Share Studio',studioShareLink:'Studio link',studioCopied:'Studio link copied.',studioCopyFallback:'Copy the selected link to share the Studio.'});
Object.assign(words.ar,{byStudio:'مشروع من DAWA STUDIO',founder:'من إبداع محمد ضوهـ.',freeCore:'مساحة إبداعية مجانية ومفتوحة المصدر للمصممين.',studioSite:'موقع الاستوديو',portfolio:'معرض الأعمال',shareStudio:'شارك المنصة',studioShareLink:'رابط المنصة',studioCopied:'تم نسخ رابط المنصة.',studioCopyFallback:'انسخ الرابط المحدد لمشاركة المنصة.'});
Object.assign(words.en,{jumpBrand:'Create a brand board ↓',brandTitle:'Brand guidelines generator',brandLocal:'Local to this browser',brandIntro:'Turn your live design system into a client-ready brand foundations document.',briefName:'Brand / project name',briefTagline:'Tagline',briefDescription:'Brand direction / concept',downloadBrand:'Download brand board (HTML)',clearBrief:'Clear brief',brandPrivacy:'Open the downloaded HTML to print or save as PDF. Brief text stays in this browser and is included in the downloaded document, not workspace share links or tokens.',brandDownload:'Brand board download requested.',briefCleared:'Brand brief cleared.'});
Object.assign(words.ar,{jumpBrand:'أنشئ لوحة هوية ↓',brandTitle:'منشئ دليل الهوية البصرية',brandLocal:'محلي في هذا المتصفح',brandIntro:'حوّل نظام التصميم المباشر إلى مستند لأسس الهوية لتقديمه للعميل.',briefName:'اسم العلامة / المشروع',briefTagline:'العبارة التعريفية',briefDescription:'التوجه الإبداعي / فكرة الهوية',downloadBrand:'تنزيل لوحة الهوية (HTML)',clearBrief:'مسح الموجز',brandPrivacy:'افتح ملف HTML الذي نزّلته لطباعته أو حفظه PDF. يبقى نص الموجز في المتصفح ويظهر في المستند المُنزّل فقط، وليس في روابط المشاركة أو رموز التصميم.',brandDownload:'تم طلب تنزيل لوحة الهوية.',briefCleared:'تم مسح موجز الهوية.'});
Object.assign(words.en,{projectsTitle:'Project library',projectsLocal:'Saved in this browser',projectsIntro:'Save a named snapshot of your settings and brand brief. Loading replaces the current workspace; saved snapshots stay unchanged.',projectName:'Snapshot name',projectSelect:'Saved snapshots',projectSave:'Save snapshot',projectLoad:'Load selected',projectExport:'Export selected JSON',projectRemove:'Remove selected',projectImport:'Import snapshot JSON',projectPrivacy:'Backups contain your brand brief and settings. Keep confidential files private. Import adds a snapshot without opening or overwriting existing work.',projectEmpty:'No saved snapshots',projectChoose:'Choose a snapshot',projectSaved:'Snapshot saved.',projectImported:'Snapshot imported. Select Load to open it.',projectLoaded:'Snapshot loaded.',projectLoadedUnsaved:'Snapshot loaded, but current workspace persistence is unavailable.',projectRemoved:'Snapshot removed.',projectNameError:'Enter a name of 1–80 characters.',projectDuplicate:'That name already exists. Choose a different name.',projectLimit:'The library is full (20 snapshots). Export a backup before removing a snapshot.',projectInvalid:'Invalid or unsupported project file. Nothing was imported.',projectStorage:'Project library unavailable. Existing saved data has not been overwritten.',projectLoadConfirm:'Replace the current workspace and brand brief? Save a snapshot first if needed.',projectRemoveConfirm:'Remove the selected snapshot from this browser? Export a backup first if needed.'});
Object.assign(words.ar,{projectsTitle:'مكتبة المشروعات',projectsLocal:'محفوظة في هذا المتصفح',projectsIntro:'احفظ نسخة باسم من إعداداتك وموجز الهوية. يحل التحميل محل مساحة العمل الحالية ولا يغيّر النسخ المحفوظة.',projectName:'اسم النسخة',projectSelect:'النسخ المحفوظة',projectSave:'حفظ نسخة',projectLoad:'تحميل المحددة',projectExport:'تصدير المحددة JSON',projectRemove:'إزالة المحددة',projectImport:'استيراد نسخة JSON',projectPrivacy:'تتضمن النسخ الاحتياطية موجز الهوية والإعدادات. احتفظ بالملفات السرية خاصة. يضيف الاستيراد نسخة دون فتح العمل الحالي أو الكتابة فوق النسخ الأخرى.',projectEmpty:'لا توجد نسخ محفوظة',projectChoose:'اختر نسخة',projectSaved:'تم حفظ النسخة.',projectImported:'تم استيراد النسخة. اختر تحميل لفتحها.',projectLoaded:'تم تحميل النسخة.',projectLoadedUnsaved:'تم التحميل، لكن حفظ مساحة العمل الحالية غير متاح.',projectRemoved:'تمت إزالة النسخة.',projectNameError:'أدخل اسماً من ١ إلى ٨٠ حرفاً.',projectDuplicate:'هذا الاسم موجود بالفعل. اختر اسماً آخر.',projectLimit:'المكتبة ممتلئة (٢٠ نسخة). صدّر نسخة احتياطية قبل إزالة أي نسخة.',projectInvalid:'ملف مشروع غير صالح أو غير مدعوم. لم يتم الاستيراد.',projectStorage:'مكتبة المشروعات غير متاحة. لم تتم الكتابة فوق البيانات المحفوظة.',projectLoadConfirm:'استبدال مساحة العمل الحالية وموجز الهوية؟ احفظ نسخة أولاً عند الحاجة.',projectRemoveConfirm:'إزالة النسخة المحددة من هذا المتصفح؟ صدّر نسخة احتياطية أولاً عند الحاجة.'});
Object.assign(words.en,{"canvasTitle":"Artboard & export lab","jumpArtboard":"Create an artboard ↓","exportPreset":"Size preset","customSize":"Custom aspect and width","squareSize":"Square · 1080 × 1080","portraitSize":"Portrait · 1080 × 1350","storySize":"Story · 1080 × 1920","landscapeSize":"Landscape · 1920 × 1080","artboardCard":"Palette card","artboardIntro":"Create a shareable palette card from your live colours. Choose its size above, then customise the text and download the artwork.","artboardTitle":"Short title","artboardCaption":"Short caption","artboardFormat":"File format","artboardPreview":"Palette card preview","artboardDefaultTitle":"Your colour system","artboardDefaultCaption":"A palette built for consistency.","artboardPrivacy":"Text is temporary and stays in this browser. Exported files are opaque RGB images, not print-ready files. Limits: 8,192 pixels per side and 16 megapixels.","artboardDownload":"Download artwork","artboardTooLarge":"Choose smaller dimensions to export this artwork.","artboardError":"The browser could not create this image. Try a smaller size or PNG.","artboardDone":"Artwork download requested."});
Object.assign(words.ar,{"canvasTitle":"لوحة التصميم والتصدير","jumpArtboard":"أنشئ لوحة تصميم ↓","exportPreset":"مقاس جاهز","customSize":"نسبة وعرض مخصصان","squareSize":"مربع · 1080 × 1080","portraitSize":"طولي · 1080 × 1350","storySize":"قصة · 1080 × 1920","landscapeSize":"عرضي · 1920 × 1080","artboardCard":"بطاقة لوحة الألوان","artboardIntro":"أنشئ بطاقة ألوان قابلة للمشاركة من ألوانك الحالية. اختر المقاس ثم خصص النص ونزّل التصميم.","artboardTitle":"عنوان قصير","artboardCaption":"وصف قصير","artboardFormat":"صيغة الملف","artboardPreview":"معاينة بطاقة الألوان","artboardDefaultTitle":"نظام ألوانك","artboardDefaultCaption":"لوحة ألوان لهوية متناسقة.","artboardPrivacy":"النص مؤقت ويبقى في المتصفح. المخرجات صور RGB غير شفافة وليست ملفات جاهزة للطباعة. الحد الأقصى: 8192 بكسل لكل ضلع و16 ميجابكسل.","artboardDownload":"تنزيل التصميم","artboardTooLarge":"اختر أبعاداً أصغر لتصدير التصميم.","artboardError":"تعذر إنشاء الصورة في المتصفح. جرّب مقاساً أصغر أو PNG.","artboardDone":"تم طلب تنزيل التصميم."});
Object.assign(words.en,{"printTitle":"Print setup","printPlanning":"Production planning","printIntro":"Plan independent trim dimensions, bleed and safe area at your required raster resolution. Confirm these settings with your printer.","printUnit":"Trim unit","printWidth":"Trim width","printHeight":"Trim height","printPpi":"Resolution (PPI)","printBleed":"Bleed per edge (mm)","printSafe":"Safe margin per edge (mm)","printTrim":"Trim size","printTotal":"Size including bleed","printSafeSize":"Safe area","printLegendBleed":"Bleed","printNote":"Values are interpreted in the selected unit; pixel sizes are rounded. PPI is for raster detail, not printer DPI. This is a geometry plan, not a print-ready artwork or CMYK conversion. Settings are temporary.","printDownload":"Download print specification (JSON)","jumpPrint":"Plan print sizes ↓","printInvalid":"Enter valid positive dimensions, an integer PPI from 1 to 2,400 and margins that leave a positive safe area. Pixel inputs must be whole numbers.","printOverLimit":"This geometry is valid, but the full raster dimensions exceed the Studio image-export limit. Use the specification in your production software.","printWithinLimit":"The calculated full raster dimensions are within the Studio's size limit. This does not certify a print-ready file."});
Object.assign(words.ar,{"printTitle":"إعداد الطباعة","printPlanning":"تخطيط الإنتاج","printIntro":"خطط لمقاس القص المستقل وهوامش النزف والأمان بدقة الصور المطلوبة. تأكد من المواصفات مع جهة الطباعة.","printUnit":"وحدة مقاس القص","printWidth":"عرض القص","printHeight":"ارتفاع القص","printPpi":"الدقة (بكسل/بوصة PPI)","printBleed":"نزف لكل جانب (مم)","printSafe":"هامش أمان لكل جانب (مم)","printTrim":"مقاس القص","printTotal":"المقاس شاملاً النزف","printSafeSize":"منطقة الأمان","printLegendBleed":"النزف","printNote":"تُفسّر القيم بالوحدة المختارة وتُقرّب أبعاد البكسل. PPI يخص دقة الصورة وليس DPI للطابعة. هذه مواصفات هندسية وليست ملفاً جاهزاً للطباعة أو تحويلاً إلى CMYK. الإعدادات مؤقتة.","printDownload":"تنزيل مواصفات الطباعة (JSON)","jumpPrint":"خطط لمقاسات الطباعة ↓","printInvalid":"أدخل أبعاداً موجبة ودقة صحيحة من 1 إلى 2400 وهوامش تترك مساحة أمان موجبة. يجب أن تكون قيم البكسل أعداداً صحيحة.","printOverLimit":"الأبعاد الهندسية صالحة، لكن الصورة الكاملة تتجاوز حد التصدير في Studio. استخدم المواصفات في برنامج الإنتاج.","printWithinLimit":"أبعاد الصورة الكاملة المحسوبة ضمن حد المقاس في Studio. هذا لا يعني أن الملف جاهز للطباعة."});
Object.assign(words.en,{themeLabel:'Appearance',themeSystem:'System',themeLight:'Light',themeDark:'Dark'});
Object.assign(words.ar,{themeLabel:'المظهر',themeSystem:'النظام',themeLight:'فاتح',themeDark:'داكن'});
const themeKey='dawa-studio-theme';
const themeSelect=$('studio-theme');
const systemTheme=matchMedia('(prefers-color-scheme: dark)');
let theme='system';
try{const saved=localStorage.getItem(themeKey);if(['system','light','dark'].includes(saved))theme=saved;}catch{}
function applyTheme(){
  document.documentElement.dataset.theme=theme==='system'?(systemTheme.matches?'dark':'light'):theme;
  themeSelect.value=theme;
}
themeSelect.addEventListener('change',()=>{
  theme=themeSelect.value;
  try{localStorage.setItem(themeKey,theme);}catch{}
  applyTheme();
});
systemTheme.addEventListener('change',applyTheme);
applyTheme();
const storageKey='dawa-studio-v1';
function readSaved(){
  const shared=location.hash.startsWith('#state=')?decodeState(location.hash.slice(7)):null;
  if(shared) return shared;
  try { return decodeState(localStorage.getItem(storageKey)) || normalise(DEFAULT); }
  catch { return normalise(DEFAULT); }
}
let state=readSaved(), data=derive(state);
const t=key=>words[state.lang][key]??key;
function el(tag,cls,text){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text!==undefined)node.textContent=text;
  return node;
}
function update(patch){
  state=normalise({...state,...patch});
  let persisted=true;try { localStorage.setItem(storageKey,encodeState(state)); } catch {persisted=false;}
  // A previously shared URL should not override subsequent local edits on reload.
  if(location.hash.startsWith('#state='))try{history.replaceState(null,'',location.pathname+location.search);}catch{}
  $('share-url').hidden=true;$('share-label').hidden=true;
  $('status').textContent='';
  render();
  return persisted;
}
function setColour(role,value,field){
  try{
    const hex=rgbToHex(hexToRgb(value.trim()));
    if(field)field.setCustomValidity('');
    update({palette:{...state.palette,[role]:hex}});
  }catch{
    if(field){field.setCustomValidity(t('invalidHex'));field.reportValidity();}
  }
}
for(const role of ROLES){
  const row=el('div','colour-row');
  const label=el('label','',t(role));label.htmlFor='picker-'+role;label.dataset.i=role;
  const picker=el('input');picker.type='color';picker.id='picker-'+role;
  const hex=el('input','hex');hex.type='text';hex.id='hex-'+role;hex.maxLength=7;hex.autocomplete='off';hex.spellcheck=false;
  picker.addEventListener('input',()=>setColour(role,picker.value));
  hex.addEventListener('input',()=>hex.setCustomValidity(''));
  hex.addEventListener('change',()=>setColour(role,hex.value,hex));
  hex.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();setColour(role,hex.value,hex);}});
  row.append(label,picker,hex);$('palette').append(row);
}
for(const key of ['base','ratio','spacing'])$(key).addEventListener('input',()=>update({[key]:Number($(key).value)}));
document.querySelectorAll('[data-preset]').forEach(button=>button.addEventListener('click',()=>update({palette:PRESETS[button.dataset.preset]})));
document.querySelectorAll('input[name=direction]').forEach(input=>input.addEventListener('change',()=>update({direction:input.value})));
$('language').addEventListener('click',()=>{const lang=state.lang==='en'?'ar':'en';update({lang,direction:lang==='ar'?'rtl':'ltr'});});
$('reset').addEventListener('click',()=>{update({...DEFAULT,lang:state.lang,direction:state.lang==='ar'?'rtl':'ltr'});$('status').textContent=t('resetDone');});
const layoutInputs={'grid-width':'width','grid-columns':'columns','grid-margin':'margin','grid-gutter':'gutter','canvas-width':'outputWidth'};
for(const [id,key] of Object.entries(layoutInputs)){
  $(id).addEventListener('change',()=>{const value=$(id).valueAsNumber;update({layout:{...state.layout,[key]:Number.isFinite(value)?value:state.layout[key]}});});
  $(id).addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();$(id).blur();}});
}
$('canvas-aspect').addEventListener('change',()=>update({layout:{...state.layout,aspect:$('canvas-aspect').value}}));
async function copyLayout(text){
  try{await navigator.clipboard.writeText(text);$('status').textContent=t('layoutCopied');}
  catch{$('status').textContent=t('layoutCopyFailed');}
}
$('copy-grid').addEventListener('click',()=>copyLayout(data.layout.css));
$('copy-dimensions').addEventListener('click',()=>copyLayout(data.layout.settings.outputWidth+' × '+data.layout.outputHeight+' px'));
const artboardOptions=()=>({
  palette:state.palette,title:$('artboard-title').value||t('artboardDefaultTitle'),
  caption:$('artboard-caption').value||t('artboardDefaultCaption'),direction:state.direction,
  roles:Object.fromEntries(ROLES.map(role=>[role,t(role)]))
});
let artboardBusy=false;
function renderArtboard(){
  const {settings,outputHeight}=data.layout,w=settings.outputWidth;
  const preset=Object.entries(EXPORT_PRESETS).find(([,p])=>p.outputWidth===w&&p.aspect===settings.aspect);
  $('artboard-preset').value=preset?.[0]||'custom';
  $('artboard-title').placeholder=t('artboardDefaultTitle');$('artboard-caption').placeholder=t('artboardDefaultCaption');
  const canvas=$('artboard-preview'), status=$('artboard-status');
  const valid=canExport(w,outputHeight);
  $('artboard-download').disabled=!valid||artboardBusy;
  canvas.hidden=!valid;
  if(!valid){status.textContent=t('artboardTooLarge');return;}
  status.textContent='';
  try{paintArtboard(canvas,w,outputHeight,artboardOptions(),true);}
  catch{canvas.hidden=true;$('artboard-download').disabled=true;status.textContent=t('artboardError');}
}
$('artboard-preset').addEventListener('change',()=>{
  const preset=EXPORT_PRESETS[$('artboard-preset').value];
  if(preset)update({layout:{...state.layout,...preset}});
});
for(const id of ['artboard-title','artboard-caption'])$(id).addEventListener('input',renderArtboard);
$('artboard-download').addEventListener('click',async()=>{
  if(artboardBusy)return;
  const {settings,outputHeight:h}=data.layout,w=settings.outputWidth;
  const format=$('artboard-format').value, type='image/'+format;
  let canvas;
  artboardBusy=true;$('artboard-download').disabled=true;
  try{
    const name=exportFileName(w,h,format);
    canvas=document.createElement('canvas');
    paintArtboard(canvas,w,h,artboardOptions());
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,type,0.92));
    if(!blob||blob.type!==type)throw new Error('Image encoding unavailable');
    const url=URL.createObjectURL(blob),link=el('a');
    link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    $('artboard-status').textContent=t('artboardDone');
  }catch{$('artboard-status').textContent=t('artboardError');}
  finally{
    if(canvas){canvas.width=1;canvas.height=1;}
    artboardBusy=false;$('artboard-download').disabled=!canExport(data.layout.settings.outputWidth,data.layout.outputHeight);
  }
});
const printInputs=['print-width','print-height','print-ppi','print-bleed','print-safe','print-unit'];
function currentPrintPlan(){
  return printPlan({width:$('print-width').valueAsNumber,height:$('print-height').valueAsNumber,
    unit:$('print-unit').value,ppi:$('print-ppi').valueAsNumber,bleedMm:$('print-bleed').valueAsNumber,safeMm:$('print-safe').valueAsNumber});
}
function renderPrint(){
  const plan=currentPrintPlan();
  $('print-download').disabled=!plan;
  $('print-results').hidden=!plan;
  $('print-download-status').textContent='';
  if(!plan){$('print-status').textContent=t('printInvalid');return;}
  const format=s=>s.mm.width.toFixed(2)+' × '+s.mm.height.toFixed(2)+' mm · '+s.px.width+' × '+s.px.height+' px';
  for(const key of ['trim','bleed','safe'])$('print-'+key+'-dimensions').textContent=format(plan[key]);
  const w=plan.bleed.mm.width,h=plan.bleed.mm.height;
  const proof=$('print-proof'),trim=$('print-trim-box'),safe=$('print-safe-box');
  const scale=200/Math.max(w,h);
  proof.style.width=(w*scale)+'px';proof.style.aspectRatio=w+' / '+h;
  trim.style.inset=(plan.bleedMm/h*100)+'% '+(plan.bleedMm/w*100)+'%';
  safe.style.inset=(plan.safeMm/plan.trim.mm.height*100)+'% '+(plan.safeMm/plan.trim.mm.width*100)+'%';
  $('print-status').textContent=t(plan.rasterWithinStudioLimits?'printWithinLimit':'printOverLimit');
}
for(const id of printInputs)$(id).addEventListener(id==='print-unit'?'change':'input',renderPrint);
$('print-download').addEventListener('click',()=>{
  const plan=currentPrintPlan();
  if(plan)download('dawa-print-specification.json',JSON.stringify(plan,null,2),'application/json','print-download-status');
});
function renderLayout(){
  const layout=data.layout,settings=layout.settings;
  for(const [id,key] of Object.entries(layoutInputs))$(id).value=String(settings[key]);
  $('canvas-aspect').value=settings.aspect;
  const preview=$('grid-preview');
  preview.style.gridTemplateColumns='repeat('+settings.columns+', minmax(0, 1fr))';
  preview.style.paddingInline=layout.marginPercent+'%';
  preview.style.columnGap=layout.gutterPercent+'%';
  preview.replaceChildren(...Array.from({length:settings.columns},()=>el('span','grid-column')));
  $('grid-column-width').textContent=Number(layout.columnWidth.toFixed(2))+' px';
  $('grid-content-width').textContent=layout.contentWidth+' px';
  $('canvas-size').textContent=settings.outputWidth+' × '+layout.outputHeight+' px';
  const shape=$('canvas-shape');
  shape.style.width=Math.min(100,layout.ratio*100)+'%';
  shape.style.height='auto';
  shape.style.aspectRatio=settings.aspect.replace(':',' / ');
}
function readBrief(){
  try{return normaliseBrief(JSON.parse(localStorage.getItem(BRIEF_KEY)));}catch{return normaliseBrief(DEFAULT_BRIEF);}
}
let brief=readBrief();
const briefFields={name:'brief-name',tagline:'brief-tagline',description:'brief-description'};
const brandStyles=el('style');brandStyles.textContent=BRAND_BOARD_CSS;document.head.append(brandStyles);
function saveBrief(){try{localStorage.setItem(BRIEF_KEY,JSON.stringify(brief));return true;}catch{return false;}}
function renderBrand(){ $('brand-board').innerHTML=createBrandBoard(state,brief).html; }
for(const [key,id] of Object.entries(briefFields)){
  $(id).value=brief[key];
  $(id).addEventListener('input',()=>{brief=normaliseBrief({...brief,[key]:$(id).value});saveBrief();$('brand-status').textContent='';renderBrand();});
}
$('clear-brief').addEventListener('click',()=>{brief=normaliseBrief(DEFAULT_BRIEF);saveBrief();for(const id of Object.values(briefFields))$(id).value='';renderBrand();$('brand-status').textContent=t('briefCleared');});
$('download-brand').addEventListener('click',()=>{
  download('dawa-brand-guidelines.html',exportBrandBoard(state,brief),'text/html;charset=utf-8','brand-status');
  $('brand-status').textContent=t('brandDownload');
});
// Named snapshots are explicit copies; changing live settings never overwrites them.
const projectStatus=key=>{$('project-status').textContent=t(key);};
let projectSelection='';
function renderProjects(){
  let projects;
  try{projects=readProjects(localStorage);$('project-save').disabled=false;$('project-import').disabled=false;}
  catch{projects=[];$('project-save').disabled=true;$('project-import').disabled=true;projectStatus('projectStorage');}
  const select=$('project-select');
  const placeholder=el('option','',t(projects.length?'projectChoose':'projectEmpty'));placeholder.value='';
  select.replaceChildren(placeholder,...projects.map(p=>{const option=el('option','',p.name);option.value=p.name;return option;}));
  if(!projects.some(p=>p.name===projectSelection))projectSelection='';
  select.value=projectSelection;
  for(const id of ['project-load','project-export','project-remove'])$(id).disabled=!projectSelection;
}
function selectedProject(){
  const project=readProjects(localStorage).find(p=>p.name===projectSelection);
  if(!project)throw new Error('missing');
  return project;
}
function projectError(error,importing=false){
  const key=({name:'projectNameError',duplicate:'projectDuplicate',limit:'projectLimit'})[error.message];
  return key||((importing&&(error instanceof SyntaxError||error.message==='format'))?'projectInvalid':'projectStorage');
}
$('project-select').addEventListener('change',()=>{projectSelection=$('project-select').value;renderProjects();$('project-status').textContent='';});
$('project-save').addEventListener('click',()=>{
  try{
    const project=createProject($('project-name').value,state,brief);
    addProject(localStorage,project);projectSelection=project.name;renderProjects();
    $('project-name').value='';projectStatus('projectSaved');
  }catch(error){projectStatus(projectError(error));}
});
$('project-load').addEventListener('click',()=>{
  try{
    const project=selectedProject();
    if(!window.confirm(t('projectLoadConfirm')))return;
    brief=normaliseBrief(project.brief);
    for(const [key,id] of Object.entries(briefFields))$(id).value=brief[key];
    const briefSaved=saveBrief();
    const stateSaved=update(project.state);
    $('brand-status').textContent='';
    projectStatus(briefSaved&&stateSaved?'projectLoaded':'projectLoadedUnsaved');
  }catch(error){projectStatus(projectError(error));}
});
$('project-export').addEventListener('click',()=>{
  try{download('dawa-project.json',encodeProject(selectedProject()),'application/json','project-status');}
  catch(error){projectStatus(projectError(error));}
});
$('project-remove').addEventListener('click',()=>{
  try{
    const project=selectedProject();if(!window.confirm(t('projectRemoveConfirm')))return;
    removeProject(localStorage,project.name);projectSelection='';renderProjects();projectStatus('projectRemoved');
  }catch(error){projectStatus(projectError(error));}
});
$('project-import').addEventListener('change',async()=>{
  const input=$('project-import'),file=input.files[0];if(!file)return;
  input.value='';
  let project;
  try{
    if(file.size>MAX_BACKUP_BYTES)throw new Error('format');
    project=decodeProject(await file.text());
  }catch{projectStatus('projectInvalid');return;}
  try{addProject(localStorage,project);projectSelection=project.name;renderProjects();projectStatus('projectImported');}
  catch(error){projectStatus(projectError(error));}
});
window.addEventListener('storage',event=>{if(event.key===PROJECTS_KEY||event.key===null)renderProjects();});
function render(){
  data=derive(state);
  document.documentElement.lang=state.lang;document.documentElement.dir=state.lang==='ar'?'rtl':'ltr';
  document.querySelectorAll('[data-i]').forEach(node=>node.textContent=t(node.dataset.i));
  document.querySelectorAll('[data-aria]').forEach(node=>node.setAttribute('aria-label',t(node.dataset.aria)));
  $('language').textContent=state.lang==='en'?'العربية':'English';$('language').lang=state.lang==='en'?'ar':'en';
  for(const role of ROLES){
    const picker=$('picker-'+role),hex=$('hex-'+role);
    picker.value=state.palette[role];picker.setAttribute('aria-label',t('choose')+' '+t(role));
    hex.value=state.palette[role];hex.setAttribute('aria-label',t(role)+' — '+t('hex'));hex.setCustomValidity('');
  }
  document.querySelectorAll('[data-preset]').forEach(button=>button.setAttribute('aria-pressed',String(ROLES.every(role=>state.palette[role]===PRESETS[button.dataset.preset][role]))));
  for(const key of ['base','ratio','spacing']){
    $(key).value=String(state[key]);
    $(key+'-value').textContent=key==='ratio'?state[key].toFixed(2):state[key]+' px';
  }
  document.querySelectorAll('input[name=direction]').forEach(input=>input.checked=input.value===state.direction);
  const preview=$('preview');preview.dir=state.direction;
  for(const role of ROLES)preview.style.setProperty('--'+role,state.palette[role]);
  preview.style.setProperty('--button-ink',contrastRatio(state.palette.primary,'#fff')>=contrastRatio(state.palette.primary,'#000')?'#fff':'#000');
  preview.style.setProperty('--preview-title','clamp(20px, 4.5vw, '+Math.min(84,data.type.at(-1))+'px)');
  preview.style.setProperty('--preview-base',state.base+'px');
  preview.style.setProperty('--space',data.space[5]+'px');$('preview-direction').textContent=state.direction.toUpperCase();

  $('ramp').replaceChildren(...data.ramp.map(hex=>{
    const swatch=el('div','swatch');const color=el('div','swatch-colour');color.style.backgroundColor=hex;
    color.setAttribute('aria-hidden','true');swatch.append(color,el('code','',hex));return swatch;
  }));
  $('contrast').replaceChildren(...data.matrix.map(pair=>{
    const row=el('tr'),name=el('td'),dots=el('span','pair-dots');
    dots.setAttribute('aria-hidden','true');
    for(const role of [pair.a,pair.b]){const dot=el('span');dot.style.backgroundColor=state.palette[role];dots.append(dot);}
    name.append(dots,document.createTextNode(t(pair.a)+' / '+t(pair.b)));
    const ratio=el('td','',pair.ratio.toFixed(2)+':1');ratio.dir='ltr';
    row.append(name,ratio,el('td',pair.aaNormal?'passes':'fails',t(pair.aaNormal?'pass':'fail')),el('td',pair.aaaNormal?'passes':'fails',t(pair.aaaNormal?'pass':'fail')));return row;
  }));
  $('contrast-summary').textContent=data.matrix.filter(pair=>pair.aaNormal).length+'/'+data.matrix.length+' '+t('pairs');
  $('type-scale').replaceChildren(...data.type.map(size=>{
    const row=el('div','type-row'),sample=el('span','sample',t('typeSample'));
    sample.style.fontSize=Math.min(size,72)+'px';row.append(sample,el('span','unit',size+' px'));return row;
  }));
  $('fluid-output').textContent=data.fluid;
  renderLayout();
  renderArtboard();
  renderPrint();
  renderBrand();
  renderProjects();
  $('space-scale').replaceChildren(...data.space.map(size=>{
    const row=el('div','space-row'),bar=el('span','space-bar'+(size===0?' zero':''));
    bar.style.width=(size/data.space.at(-1)*72)+'%';row.append(bar,el('span','unit',size+' px'));return row;
  }));
}
function download(filename,text,type,statusId='status'){
  const url=URL.createObjectURL(new Blob([text+'\n'],{type}));
  const link=el('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);$(statusId).textContent=t('downloaded');
}
$('json').addEventListener('click',()=>download('dawa-tokens.json',data.json,'application/json'));
$('css').addEventListener('click',()=>download('dawa-tokens.css',data.css,'text/css'));
$('copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(data.css);$('status').textContent=t('copied');}
  catch{$('status').textContent=t('copyFailed');}
});
$('share').addEventListener('click',async()=>{
  const url=new URL(location.href);url.hash='state='+encodeState(state);
  const field=$('share-url');field.value=url.href;field.hidden=false;$('share-label').hidden=false;
  try{await navigator.clipboard.writeText(url.href);$('status').textContent=t('shared');}
  catch{field.focus();field.select();$('status').textContent=t('shareFailed');}
});
$('share-studio').addEventListener('click',async()=>{
  const url='https://mohameddawa.github.io/dawa-design-engine/';
  const field=$('studio-share-url'),label=$('studio-share-label'),status=$('studio-share-status');
  if(typeof navigator.share==='function'){
    try{await navigator.share({title:'DAWA Design Engine — Studio',url});return;}catch(error){if(error.name==='AbortError')return;}
  }
  field.value=url;field.hidden=false;label.hidden=false;
  try{await navigator.clipboard.writeText(url);status.textContent=t('studioCopied');}
  catch{field.focus();field.select();status.textContent=t('studioCopyFallback');}
});
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#state=')){state=readSaved();render();}});
render();
