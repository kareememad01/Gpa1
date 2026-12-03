/* ==========================================================================
   app.js — GPA Calculator (vanilla JS, no frameworks, no external APIs)
   Sections:
     1) Grade scale + i18n dictionary
     2) State (localStorage persistence)
     3) Pure calculation functions (also used by the self-tests)
     4) Rendering (course rows, scale settings)
     5) Live recalculation + count-up animation
     6) Validation
     7) Target planner
     8) Copy / Share / Reset / Theme / Language
     9) Self-tests (3 worked examples)
    10) Init
   ========================================================================== */
"use strict";

/* ---------- 1) Grade scale + i18n ---------- */
var GRADE_ORDER = ["A+","A","A-","B+","B","B-","C+","C","C-","D+","D","F"];
var DEFAULT_SCALE = {"A+":4.0,"A":4.0,"A-":3.7,"B+":3.3,"B":3.0,"B-":2.7,"C+":2.3,"C":2.0,"C-":1.7,"D+":1.3,"D":1.0,"F":0.0};

var I18N = {
  ar: {
    brand:"STOPER — by Kareem Emad", darkMode:"الوضع الليلي", lightMode:"الوضع النهاري",
    heroTitleA:"حاسبة المعدل التراكمي",
    heroSub:"احسب معدل الترم والمعدل التراكمي بدقة، وخطّط للمعدل اللي محتاجه عشان توصل لهدفك — مصممة لطلاب الجامعات المصرية بنظام الساعات المعتمدة.",
    badge1:"سلم 4.0 قابل للتعديل", badge2:"حفظ تلقائي على جهازك", badge3:"بدون حسابات أو إعلانات",
    coursesTitle:"مواد الترم",
    coursesSub:"أضف موادك وساعاتها وتقديرها — اسم المادة اختياري. النتيجة بتتحدث فوراً وانت بتكتب.",
    colName:"اسم المادة (اختياري)", colHours:"الساعات", colGrade:"التقدير", colPoints:"النقاط",
    addCourse:"إضافة مادة", courseNamePh:"مثال: فارماكولوجي", pointsWord:"نقطة",
    cumTitle:"المعدل التراكمي",
    cumSub:"دخّل معدلك التراكمي الحالي وساعاتك اللي خلصتها، وهنحسب التراكمي الجديد بعد ترمك الحالي.",
    prevGpa:"المعدل التراكمي السابق", prevHours:"الساعات المنجزة سابقاً",
    cumResultLabel:"المعدل التراكمي الجديد:", totalHoursAfter:"(إجمالي {h} ساعة)",
    targetTitle:"مخطّط الهدف",
    targetSub:"عايز توصل لمعدل تراكمي معين؟ هنقولك محتاج تجيب كام الترم ده بالظبط.",
    targetGpa:"المعدل التراكمي المستهدف", plannedHours:"ساعات الترم المخططة",
    settingsTitle:"إعدادات سلم التقديرات",
    settingsSub:"الجامعات بتختلف في قيم التقديرات — عدّل أي قيمة وهتتطبق فوراً على كل الحسابات. الافتراضي هو سلم 4.0 القياسي.",
    resetScale:"استعادة السلم الافتراضي",
    disclaimer:"تنبيه: النتائج دي تقديرية لمساعدتك على التخطيط فقط، والمعدل الرسمي المعتمد هو اللي بتعلنه جامعتك وكليتك وفق لائحتها.",
    testsTitle:"اختبارات الحساب (أمثلة محلولة)",
    testsSub:"ثلاثة أمثلة محلولة يدوياً، والحاسبة بتتحقق منها تلقائياً عند فتح الصفحة:",
    publishTitle:"النشر على GitHub Pages",
    publishSub:"الموقع 3 ملفات جاهزة للنشر كما هي:",
    publishFileNote:"(index.html + style.css + app.js — ارفعهم التلاتة مع بعض)",
    resultTitle:"نتيجتك", semGpaLabel:"معدل الترم",
    statHours:"إجمالي الساعات", statPoints:"إجمالي النقاط", statCum:"المعدل التراكمي", statCourses:"عدد المواد",
    copy:"نسخ النتيجة", share:"مشاركة", resetAll:"تصفير الكل",
    resetTitle:"تصفير كل البيانات؟",
    resetBody:"هيتم مسح كل المواد والمعدلات المحفوظة، والبدء من جديد. الخطوة دي مش هينفع تتراجع عنها.",
    cancel:"إلغاء", resetConfirm:"نعم، صفّر الكل",
    footerNote:"حاسبة معدل تراكمي لطلاب الجامعات المصرية — بياناتك محفوظة على جهازك فقط.",
    honorsExcellent:"امتياز", honorsVeryGood:"جيد جداً", honorsGood:"جيد", honorsPass:"مقبول", honorsWeak:"يحتاج تحسين",
    errHours:"الساعات لازم تكون رقم أكبر من صفر.",
    errPrevGpa:"دخّل معدل سابق صحيح بين 0 و {max}.",
    errPrevHours:"الساعات السابقة لازم تكون رقم صفر أو أكبر.",
    errTargetGpa:"دخّل معدل مستهدف صحيح بين 0 و {max}.",
    errPlanned:"ساعات الترم المخططة لازم تكون أكبر من صفر.",
    errCourses:"في مادة ساعاتها مش صحيحة — راجع الصفوف المحددة بالأحمر.",
    errScale:"قيمة التقدير لازم تكون رقم بين 0 و 5.",
    needLabel:"المعدل المطلوب الترم ده:",
    verdictOk:"تقدر توصل لهدفك لو جبت معدل {g} أو أعلى في {h} ساعة الترم ده. بالتوفيق!",
    verdictImpossible:"للأسف الهدف ده مش ممكن الترم ده: محتاج معدل {g} وهو أعلى من أقصى معدل ممكن ({max}). جرّب هدفاً أقرب أو وزّعه على أكتر من ترم.",
    verdictDone:"مبروك! هدفك متحقق أصلاً حتى قبل الترم ده — أي معدل هتجيبه هيحافظ عليك فوق الهدف أو قريب منه.",
    verdictNeedData:"دخّل معدلك السابق وساعاته + الهدف وساعات الترم المخططة عشان نحسب لك المطلوب.",
    toastCopied:"اتنسخت النتيجة — الصقها في أي مكان.",
    toastCopyFail:"النسخ التلقائي مش متاح هنا — حدّد النتيجة وانسخها يدوياً.",
    toastReset:"تم تصفير كل البيانات.",
    toastScaleReset:"تمت استعادة سلم التقديرات الافتراضي.",
    copyHead:"نتيجتي من حاسبة المعدل التراكمي GPA",
    copySem:"معدل الترم: {g} من {max} ({h} ساعة، {n} مادة)",
    copyCum:"المعدل التراكمي: {g}",
    copyTarget:"هدفي: الوصول إلى {t} — المعدل المطلوب الترم ده: {g}",
    testPass:"ناجح ✓", testFail:"فشل ✗",
    del:"حذف المادة", up:"نقل المادة لأعلى", down:"نقل المادة لأسفل",
    steps:[
      "اعمل حساب مجاني على github.com لو مش عندك حساب.",
      "اعمل مستودع (Repository) جديد باسم مثل gpa-calculator وخليه Public.",
      "ارفع الملفات التلاتة index.html و style.css و app.js داخل المستودع (Upload files ثم Commit).",
      "من صفحة المستودع ادخل على Settings ثم Pages من القائمة الجانبية.",
      "في Build and deployment اختر Source: Deploy from a branch، والفرع main والمجلد / (root)، ثم Save.",
      "استنى دقيقة أو اتنين، وهتلاقي رابط موقعك ظاهر في نفس صفحة Pages — غالباً: https://username.github.io/gpa-calculator/"
    ]
  },
  en: {
    brand:"STOPER — by Kareem Emad", darkMode:"Dark mode", lightMode:"Light mode",
    heroTitleA:"GPA Calculator",
    heroSub:"Calculate your semester and cumulative GPA accurately, and plan the exact GPA you need to reach your target — built for Egyptian university students on the credit-hour system.",
    badge1:"Editable 4.0 scale", badge2:"Auto-saved on your device", badge3:"No accounts, no ads",
    coursesTitle:"Semester Courses",
    coursesSub:"Add your courses with their credit hours and grades — the course name is optional. Results update live as you type.",
    colName:"Course name (optional)", colHours:"Hours", colGrade:"Grade", colPoints:"Points",
    addCourse:"Add course", courseNamePh:"e.g. Pharmacology", pointsWord:"pts",
    cumTitle:"Cumulative GPA",
    cumSub:"Enter your current cumulative GPA and completed hours, and we will compute your new cumulative GPA after this semester.",
    prevGpa:"Previous cumulative GPA", prevHours:"Previously completed hours",
    cumResultLabel:"New cumulative GPA:", totalHoursAfter:"({h} total hours)",
    targetTitle:"Target Planner",
    targetSub:"Want to reach a specific cumulative GPA? We will tell you exactly what you need this semester.",
    targetGpa:"Target cumulative GPA", plannedHours:"Planned semester hours",
    settingsTitle:"Grade Scale Settings",
    settingsSub:"Universities differ in grade values — edit any value and it applies instantly to all calculations. The default is the standard 4.0 scale.",
    resetScale:"Restore default scale",
    disclaimer:"Note: these results are an estimate to help you plan. Your official GPA is the one issued by your university and faculty under its own regulations.",
    testsTitle:"Calculation Tests (worked examples)",
    testsSub:"Three hand-solved examples — the calculator verifies itself against them automatically on page load:",
    publishTitle:"Publish on GitHub Pages",
    publishSub:"The site is 3 files, ready to publish as-is:",
    publishFileNote:"(index.html + style.css + app.js — upload all three together)",
    resultTitle:"Your Result", semGpaLabel:"Semester GPA",
    statHours:"Total hours", statPoints:"Total points", statCum:"Cumulative GPA", statCourses:"Courses",
    copy:"Copy result", share:"Share", resetAll:"Reset all",
    resetTitle:"Reset all data?",
    resetBody:"All saved courses and GPAs will be erased and you will start fresh. This cannot be undone.",
    cancel:"Cancel", resetConfirm:"Yes, reset all",
    footerNote:"A GPA calculator for Egyptian university students — your data is saved only on your device.",
    honorsExcellent:"Excellent", honorsVeryGood:"Very Good", honorsGood:"Good", honorsPass:"Pass", honorsWeak:"Needs improvement",
    errHours:"Credit hours must be a number greater than zero.",
    errPrevGpa:"Enter a valid previous GPA between 0 and {max}.",
    errPrevHours:"Previous hours must be zero or more.",
    errTargetGpa:"Enter a valid target GPA between 0 and {max}.",
    errPlanned:"Planned semester hours must be greater than zero.",
    errCourses:"A course has invalid hours — check the rows highlighted in red.",
    errScale:"Grade value must be a number between 0 and 5.",
    needLabel:"GPA you need this semester:",
    verdictOk:"You can reach your target with a semester GPA of {g} or higher across {h} hours this term. Good luck!",
    verdictImpossible:"Unfortunately this target is not reachable this semester: it needs a GPA of {g}, above the maximum possible ({max}). Try a closer target or spread it over more semesters.",
    verdictDone:"Great news! Your target is already secured before this semester — any GPA you earn keeps you at or near it.",
    verdictNeedData:"Enter your previous GPA and hours, plus a target and planned semester hours, to compute what you need.",
    toastCopied:"Result copied — paste it anywhere.",
    toastCopyFail:"Automatic copy is not available here — select the result and copy it manually.",
    toastReset:"All data has been reset.",
    toastScaleReset:"Default grade scale restored.",
    copyHead:"My result from the GPA Calculator",
    copySem:"Semester GPA: {g} of {max} ({h} hours, {n} courses)",
    copyCum:"Cumulative GPA: {g}",
    copyTarget:"My target: reach {t} — GPA needed this semester: {g}",
    testPass:"PASS ✓", testFail:"FAIL ✗",
    del:"Delete course", up:"Move course up", down:"Move course down",
    steps:[
      "Create a free account on github.com if you do not have one.",
      "Create a new public Repository named e.g. gpa-calculator.",
      "Upload all three files — index.html, style.css and app.js — into the repository (Upload files, then Commit).",
      "Open the repository Settings, then Pages in the side menu.",
      "Under Build and deployment choose Source: Deploy from a branch, branch main, folder / (root), then Save.",
      "Wait a minute or two — your site link will appear on the same Pages screen, usually: https://username.github.io/gpa-calculator/"
    ]
  }
};

/* ---------- 2) State ---------- */
var STORAGE_KEY = "stoper-gpa-calculator-v1";
var uidCounter = 1;
function uid(){ return "c" + (uidCounter++) + "-" + Date.now().toString(36); }

function defaultState(){
  return {
    lang:"ar",
    theme:null, /* null = follow system */
    scale:Object.assign({}, DEFAULT_SCALE),
    courses:[
      {id:uid(), name:"", hours:3, grade:"A"},
      {id:uid(), name:"", hours:2, grade:"B+"},
      {id:uid(), name:"", hours:3, grade:"A-"}
    ],
    prevGpa:"", prevHours:"",
    targetGpa:"", plannedHours:""
  };
}
function loadState(){
  try{
    var raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return defaultState();
    var s = JSON.parse(raw);
    var d = defaultState();
    if(!s || typeof s !== "object") return d;
    d.lang = (s.lang === "en") ? "en" : "ar";
    d.theme = (s.theme === "dark" || s.theme === "light") ? s.theme : null;
    if(s.scale) GRADE_ORDER.forEach(function(g){
      var v = parseFloat(s.scale[g]); if(isFinite(v)) d.scale[g] = v;
    });
    if(Array.isArray(s.courses) && s.courses.length){
      d.courses = s.courses.map(function(c){
        return { id:c.id || uid(), name:String(c.name||""), hours:(c.hours===""||c.hours==null)?"":Number(c.hours), grade: GRADE_ORDER.indexOf(c.grade)>=0 ? c.grade : "A" };
      });
    }
    ["prevGpa","prevHours","targetGpa","plannedHours"].forEach(function(k){
      if(s[k] !== undefined && s[k] !== null) d[k] = String(s[k]);
    });
    return d;
  }catch(e){ return defaultState(); }
}
var state = loadState();
function saveState(){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }catch(e){ /* storage full/blocked — app keeps working in memory */ }
}
function t(key){ return (I18N[state.lang] && I18N[state.lang][key]) || I18N.ar[key] || key; }
function fmt(key, vars){
  var s = t(key);
  Object.keys(vars||{}).forEach(function(k){ s = s.replace("{"+k+"}", vars[k]); });
  return s;
}
function maxScale(){
  var m = 0; GRADE_ORDER.forEach(function(g){ m = Math.max(m, Number(state.scale[g])||0); });
  return m || 4;
}
function fmtNum(x, digits){ return isFinite(x) ? Number(x).toFixed(digits===undefined?2:digits) : "—"; }

/* ---------- 3) Pure calculations ---------- */
/* Semester totals: Σ(hours × grade points) and Σ(hours). Invalid rows are skipped here and flagged by validation. */
function semesterTotals(courses, scale){
  var hours = 0, points = 0, count = 0;
  courses.forEach(function(c){
    var h = parseFloat(c.hours);
    if(isFinite(h) && h > 0){
      hours += h; points += h * (Number(scale[c.grade])||0); count++;
    }
  });
  return { hours:hours, points:points, count:count, gpa: hours>0 ? points/hours : NaN };
}
function cumulativeGPA(prevGpa, prevHours, semPoints, semHours){
  var totalH = prevHours + semHours;
  if(totalH <= 0) return NaN;
  return (prevGpa*prevHours + semPoints) / totalH;
}
/* Needed semester GPA = (target × (prevH + plannedH) − prevGPA × prevH) / plannedH */
function neededSemesterGPA(prevGpa, prevHours, target, plannedHours){
  if(!(plannedHours > 0)) return NaN;
  return (target*(prevHours+plannedHours) - prevGpa*prevHours) / plannedHours;
}

/* ---------- DOM helpers ---------- */
function $(id){ return document.getElementById(id); }
var courseListEl, toastTimer = null;
function showToast(msg){
  var el = $("toast"); el.textContent = msg; el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ el.classList.remove("show"); }, 2600);
}

/* ---------- 4) Rendering: course rows ---------- */
var ICONS = {
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>',
  down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  del:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6"/></svg>'
};
function gradeOptions(selected){
  return GRADE_ORDER.map(function(g){
    return '<option value="'+g+'"'+(g===selected?" selected":"")+'>'+g+" · "+fmtNum(Number(state.scale[g]),2)+"</option>";
  }).join("");
}
function renderCourses(){
  courseListEl.innerHTML = "";
  state.courses.forEach(function(course, idx){
    var row = document.createElement("div");
    row.className = "course-row"; row.dataset.id = course.id;
    row.innerHTML =
      '<div class="f-name">' +
        '<input type="text" id="name-'+course.id+'" class="c-name" value="" placeholder="'+t("courseNamePh")+'" autocomplete="off" aria-label="'+t("colName")+'" /></div>' +
      '<div class="f-hours">' +
        '<input type="number" id="hours-'+course.id+'" class="c-hours" min="0" step="0.5" inputmode="decimal" value="'+(course.hours===""?"":course.hours)+'" aria-label="'+t("colHours")+'" aria-describedby="err-'+course.id+'" />' +
        '<p class="err-msg" id="err-'+course.id+'" role="alert"></p></div>' +
      '<div class="f-grade">' +
        '<select id="grade-'+course.id+'" class="c-grade" aria-label="'+t("colGrade")+'">'+gradeOptions(course.grade)+'</select></div>' +
      '<div class="row-pts"><b class="c-pts">0.0</b><small>'+t("pointsWord")+'</small></div>' +
      '<div class="row-actions">' +
        '<button type="button" class="icon-btn act-up" aria-label="'+t("up")+'" '+(idx===0?"disabled":"")+'>'+ICONS.up+'</button>' +
        '<button type="button" class="icon-btn act-down" aria-label="'+t("down")+'" '+(idx===state.courses.length-1?"disabled":"")+'>'+ICONS.down+'</button>' +
        '<button type="button" class="icon-btn danger act-del" aria-label="'+t("del")+'">'+ICONS.del+'</button>' +
      '</div>';
    row.querySelector(".c-name").value = course.name || "";
    courseListEl.appendChild(row);
  });
  updateRowPoints();
}
function updateRowPoints(){
  state.courses.forEach(function(course){
    var row = courseListEl.querySelector('[data-id="'+course.id+'"]');
    if(!row) return;
    var h = parseFloat(course.hours);
    var pts = (isFinite(h) && h>0) ? h * (Number(state.scale[course.grade])||0) : 0;
    row.querySelector(".c-pts").textContent = fmtNum(pts,1);
  });
}
/* Row events (delegated) */
function bindCourseEvents(){
  courseListEl.addEventListener("input", function(e){
    var row = e.target.closest(".course-row"); if(!row) return;
    var course = state.courses.find(function(c){ return c.id === row.dataset.id; });
    if(!course) return;
    if(e.target.classList.contains("c-name")) course.name = e.target.value;
    if(e.target.classList.contains("c-hours")) course.hours = e.target.value === "" ? "" : e.target.value;
    if(e.target.classList.contains("c-grade")) course.grade = e.target.value;
    saveState(); updateRowPoints(); recalc();
  });
  courseListEl.addEventListener("change", function(e){
    if(e.target.classList.contains("c-grade")){
      var row = e.target.closest(".course-row");
      var course = state.courses.find(function(c){ return c.id === row.dataset.id; });
      if(course){ course.grade = e.target.value; saveState(); updateRowPoints(); recalc(); }
    }
  });
  courseListEl.addEventListener("click", function(e){
    var btn = e.target.closest("button"); if(!btn) return;
    var row = btn.closest(".course-row");
    var idx = state.courses.findIndex(function(c){ return c.id === row.dataset.id; });
    if(idx < 0) return;
    if(btn.classList.contains("act-del")){
      state.courses.splice(idx,1);
      if(!state.courses.length) state.courses.push({id:uid(), name:"", hours:"", grade:"A"});
    } else if(btn.classList.contains("act-up") && idx > 0){
      var tmp = state.courses[idx-1]; state.courses[idx-1] = state.courses[idx]; state.courses[idx] = tmp;
    } else if(btn.classList.contains("act-down") && idx < state.courses.length-1){
      var tmp2 = state.courses[idx+1]; state.courses[idx+1] = state.courses[idx]; state.courses[idx] = tmp2;
    } else { return; }
    saveState(); renderCourses(); recalc();
  });
}

/* ---------- Settings: editable scale ---------- */
function renderScale(){
  var grid = $("scaleGrid"); grid.innerHTML = "";
  GRADE_ORDER.forEach(function(g){
    var item = document.createElement("div");
    item.className = "scale-item";
    item.innerHTML = '<label for="scale-'+g+'">'+g+'</label>' +
      '<input type="number" id="scale-'+g+'" data-grade="'+g+'" min="0" max="5" step="0.1" inputmode="decimal" value="'+state.scale[g]+'" />';
    grid.appendChild(item);
  });
}
function bindScaleEvents(){
  $("scaleGrid").addEventListener("input", function(e){
    var g = e.target.dataset && e.target.dataset.grade; if(!g) return;
    var v = parseFloat(e.target.value);
    var err = !(isFinite(v) && v >= 0 && v <= 5);
    e.target.classList.toggle("invalid", err);
    if(!err){
      state.scale[g] = v; saveState();
      /* refresh grade dropdown labels without losing row focus elsewhere */
      state.courses.forEach(function(c){
        var sel = $("grade-"+c.id); if(sel) sel.innerHTML = gradeOptions(c.grade);
      });
      updateRowPoints(); recalc();
    }
  });
  $("resetScaleBtn").addEventListener("click", function(){
    state.scale = Object.assign({}, DEFAULT_SCALE);
    saveState(); renderScale();
    state.courses.forEach(function(c){
      var sel = $("grade-"+c.id); if(sel) sel.innerHTML = gradeOptions(c.grade);
    });
    updateRowPoints(); recalc(); showToast(t("toastScaleReset"));
  });
}
/* ---------- 5) Live recalculation + count-up ---------- */
var displayedGpa = 0, countUpRaf = null;
function countUpTo(target){
  var el = $("semGpaValue");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce || !isFinite(target)){ el.textContent = fmtNum(target); displayedGpa = isFinite(target)?target:0; return; }
  cancelAnimationFrame(countUpRaf);
  var from = displayedGpa, start = null, dur = 450;
  function step(ts){
    if(!start) start = ts;
    var p = Math.min(1, (ts-start)/dur);
    var eased = 1 - Math.pow(1-p, 3);
    var val = from + (target-from)*eased;
    el.textContent = fmtNum(val);
    if(p < 1) countUpRaf = requestAnimationFrame(step); else displayedGpa = target;
  }
  countUpRaf = requestAnimationFrame(step);
}
function honorsFor(gpa){
  if(!isFinite(gpa)) return "";
  if(gpa >= 3.7) return t("honorsExcellent");
  if(gpa >= 3.0) return t("honorsVeryGood");
  if(gpa >= 2.5) return t("honorsGood");
  if(gpa >= 2.0) return t("honorsPass");
  return t("honorsWeak");
}

/* ---------- 6) Validation ---------- */
function setFieldError(inputId, errId, msg){
  var input = $(inputId), err = $(errId);
  if(input) input.classList.toggle("invalid", !!msg);
  if(err){ err.textContent = msg || ""; err.classList.toggle("show", !!msg); }
}
function validate(){
  var ok = true, max = maxScale();
  /* course hours */
  var anyCourseErr = false;
  state.courses.forEach(function(c){
    var h = parseFloat(c.hours);
    var bad = !(c.hours !== "" && isFinite(h) && h > 0);
    var input = $("hours-"+c.id), err = $("err-"+c.id);
    if(input) input.classList.toggle("invalid", bad);
    if(err){ err.textContent = bad ? t("errHours") : ""; err.classList.toggle("show", bad); }
    if(bad) anyCourseErr = true;
  });
  var ce = $("coursesError");
  ce.textContent = anyCourseErr ? t("errCourses") : "";
  ce.classList.toggle("show", anyCourseErr);
  if(anyCourseErr) ok = false;

  /* previous GPA / hours: optional, but must be valid if filled */
  var pg = state.prevGpa === "" ? NaN : parseFloat(state.prevGpa);
  var pgBad = state.prevGpa !== "" && !(isFinite(pg) && pg >= 0 && pg <= max);
  setFieldError("prevGpa","prevGpaError", pgBad ? fmt("errPrevGpa",{max:fmtNum(max)}) : "");
  var ph = state.prevHours === "" ? NaN : parseFloat(state.prevHours);
  var phBad = state.prevHours !== "" && !(isFinite(ph) && ph >= 0);
  setFieldError("prevHours","prevHoursError", phBad ? t("errPrevHours") : "");
  if(pgBad || phBad) ok = false;

  var tg = state.targetGpa === "" ? NaN : parseFloat(state.targetGpa);
  var tgBad = state.targetGpa !== "" && !(isFinite(tg) && tg >= 0 && tg <= max);
  setFieldError("targetGpa","targetGpaError", tgBad ? fmt("errTargetGpa",{max:fmtNum(max)}) : "");
  var pl = state.plannedHours === "" ? NaN : parseFloat(state.plannedHours);
  var plBad = state.plannedHours !== "" && !(isFinite(pl) && pl > 0);
  setFieldError("plannedHours","plannedHoursError", plBad ? t("errPlanned") : "");
  if(tgBad || plBad) ok = false;
  return ok;
}

/* ---------- Recalc everything ---------- */
var lastSummary = { semGpa:NaN, cumGpa:NaN, needed:NaN };
function recalc(){
  validate();
  var totals = semesterTotals(state.courses, state.scale);
  var max = maxScale();

  countUpTo(totals.gpa);
  $("maxScaleLabel").textContent = fmtNum(max);
  var honors = $("honorsLabel");
  if(isFinite(totals.gpa)){ honors.textContent = honorsFor(totals.gpa); honors.style.display = ""; }
  else honors.style.display = "none";

  /* progress ring: circumference 326.7 */
  var frac = isFinite(totals.gpa) ? Math.max(0, Math.min(1, totals.gpa / max)) : 0;
  $("ringBar").style.strokeDashoffset = String(326.7 * (1 - frac));

  $("statHours").textContent = fmtNum(totals.hours, totals.hours % 1 ? 1 : 0);
  $("statPoints").textContent = fmtNum(totals.points, 1);
  $("statCourses").textContent = String(totals.count);
  $("barSem").textContent = fmtNum(totals.gpa);

  /* cumulative */
  var pg = parseFloat(state.prevGpa), ph = parseFloat(state.prevHours);
  var hasPrev = isFinite(pg) && isFinite(ph) && ph >= 0 && pg >= 0 && pg <= max;
  var cum = hasPrev ? cumulativeGPA(pg, ph, totals.points, totals.hours) : (totals.hours > 0 && !state.prevGpa && !state.prevHours ? totals.gpa : NaN);
  if(!hasPrev && !state.prevGpa && !state.prevHours) cum = totals.gpa; /* no previous data: cumulative = semester */
  $("cumResult").textContent = fmtNum(cum);
  $("statCum").textContent = fmtNum(cum);
  $("barCum").textContent = fmtNum(cum);
  $("cumHoursNote").textContent = isFinite(cum) ? fmt("totalHoursAfter",{h: fmtNum((hasPrev?ph:0)+totals.hours,0)}) : "";

  /* ---------- 7) Target planner ---------- */
  var verdict = $("targetVerdict");
  var tg = parseFloat(state.targetGpa);
  var pl = parseFloat(state.plannedHours);
  if(!(isFinite(pl) && pl > 0)) pl = totals.hours; /* empty plan = this semester's hours */
  var needed = NaN;
  if(isFinite(tg) && hasPrev && isFinite(pl) && pl > 0 && tg <= max){
    needed = neededSemesterGPA(pg, ph, tg, pl);
    verdict.className = "verdict show";
    if(needed <= 0){
      verdict.classList.add("ok");
      verdict.innerHTML = t("verdictDone");
    } else if(needed > max){
      verdict.classList.add("bad");
      verdict.innerHTML = fmt("verdictImpossible",{g:fmtNum(needed), max:fmtNum(max)});
    } else {
      verdict.classList.add(needed > max - 0.3 ? "warn" : "ok");
      verdict.innerHTML = t("needLabel") + " <b>" + fmtNum(needed) + "</b><br>" +
        fmt("verdictOk",{g:fmtNum(needed), h:fmtNum(pl,0)});
    }
  } else if(state.targetGpa !== ""){
    verdict.className = "verdict show warn";
    verdict.textContent = t("verdictNeedData");
  } else {
    verdict.className = "verdict";
    verdict.textContent = "";
  }
  lastSummary = { semGpa: totals.gpa, cumGpa: cum, needed: needed, hours: totals.hours, count: totals.count };
}

/* ---------- 8) Copy / Share / Reset / Theme / Language ---------- */
function buildSummary(){
  var max = fmtNum(maxScale());
  var lines = [t("copyHead"), "——————————"];
  lines.push(fmt("copySem",{g:fmtNum(lastSummary.semGpa), max:max, h:fmtNum(lastSummary.hours,0), n:lastSummary.count}));
  if(isFinite(lastSummary.cumGpa)) lines.push(fmt("copyCum",{g:fmtNum(lastSummary.cumGpa)}));
  if(state.targetGpa !== "" && isFinite(lastSummary.needed))
    lines.push(fmt("copyTarget",{t:fmtNum(parseFloat(state.targetGpa)), g:fmtNum(lastSummary.needed)}));
  lines.push("STOPER — by Kareem Emad");
  return lines.join("\n");
}
function copyText(text, okMsg){
  function done(){ showToast(okMsg); }
  function fail(){ showToast(t("toastCopyFail")); }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done, function(){
      legacyCopy(text) ? done() : fail();
    });
  } else { legacyCopy(text) ? done() : fail(); }
}
function legacyCopy(text){
  try{
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    var ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }catch(e){ return false; }
}
function bindActions(){
  $("copyBtn").addEventListener("click", function(){ copyText(buildSummary(), t("toastCopied")); });
  $("shareBtn").addEventListener("click", function(){
    var text = buildSummary();
    if(navigator.share){
      navigator.share({ title: document.title, text: text }).catch(function(){ /* user cancelled */ });
    } else {
      copyText(text, t("toastCopied"));
    }
  });
  /* Reset uses an in-page confirmation modal (native browser dialogs are unavailable in embedded contexts) */
  var modal = $("resetModal"), lastFocus = null;
  $("resetBtn").addEventListener("click", function(){
    lastFocus = document.activeElement;
    modal.classList.add("open");
    $("resetConfirm").focus();
  });
  function closeModal(){ modal.classList.remove("open"); if(lastFocus) lastFocus.focus(); }
  $("resetCancel").addEventListener("click", closeModal);
  modal.addEventListener("click", function(e){ if(e.target === modal) closeModal(); });
  document.addEventListener("keydown", function(e){ if(e.key === "Escape") closeModal(); });
  $("resetConfirm").addEventListener("click", function(){
    var lang = state.lang, theme = state.theme;
    try{ localStorage.removeItem(STORAGE_KEY); }catch(e){}
    state = defaultState(); state.lang = lang; state.theme = theme;
    saveState(); closeModal();
    syncInputsFromState(); renderCourses(); renderScale();
    displayedGpa = 0; recalc();
    showToast(t("toastReset"));
  });

  $("themeToggle").addEventListener("click", function(){
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    state.theme = next; applyTheme(); saveState();
  });
  $("langToggle").addEventListener("click", function(){
    state.lang = state.lang === "ar" ? "en" : "ar";
    saveState(); applyLanguage();
    renderCourses(); renderScale(); recalc();
  });
  $("addCourseBtn").addEventListener("click", function(){
    state.courses.push({id:uid(), name:"", hours:"", grade:"A"});
    saveState(); renderCourses(); recalc();
    var inputs = courseListEl.querySelectorAll(".c-name");
    if(inputs.length) inputs[inputs.length-1].focus();
  });
  ["prevGpa","prevHours","targetGpa","plannedHours"].forEach(function(id){
    $(id).addEventListener("input", function(e){
      state[id] = e.target.value;
      /* planned hours auto-follows semester hours until the user edits it */
      saveState(); recalc();
    });
  });
}
function syncInputsFromState(){
  $("prevGpa").value = state.prevGpa;
  $("prevHours").value = state.prevHours;
  $("targetGpa").value = state.targetGpa;
  $("plannedHours").value = state.plannedHours;
}
function applyTheme(){
  var theme = state.theme;
  if(!theme) theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", theme);
  $("themeIconMoon").style.display = theme === "dark" ? "none" : "";
  $("themeIconSun").style.display = theme === "dark" ? "" : "none";
}
function applyLanguage(){
  var lang = state.lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = lang === "ar" ? "حاسبة المعدل التراكمي | GPA Calculator" : "GPA Calculator | حاسبة المعدل التراكمي";
  $("langToggleText").textContent = lang === "ar" ? "English" : "العربية";
  document.querySelectorAll("[data-i18n]").forEach(function(el){
    var key = el.getAttribute("data-i18n");
    if(I18N[lang][key]) el.textContent = I18N[lang][key];
  });
  var steps = $("publishSteps"); steps.innerHTML = "";
  t("steps") && I18N[lang].steps.forEach(function(s){
    var li = document.createElement("li"); li.textContent = s; steps.appendChild(li);
  });
  runTests(); /* re-render test labels in the new language */
}

/* ---------- 9) Self-tests: 3 worked examples ----------
   Example 1 (semester): 3h A (4.0) + 2h B+ (3.3) + 3h A- (3.7)
     points = 12 + 6.6 + 11.1 = 29.7 → GPA = 29.7 / 8 = 3.7125 → 3.71
   Example 2 (cumulative): previous 3.20 over 60h + example 1 semester
     (192 + 29.7) / 68 = 221.7 / 68 = 3.2603 → 3.26
   Example 3 (target): previous 3.00 over 60h, target 3.20, planned 15h
     needed = (3.20×75 − 3.00×60) / 15 = (240 − 180) / 15 = 4.00 exactly   */
function runTests(){
  var box = $("testResults"); if(!box) return;
  var tests = [];
  var ex1 = semesterTotals(
    [{hours:3,grade:"A"},{hours:2,grade:"B+"},{hours:3,grade:"A-"}], DEFAULT_SCALE);
  tests.push({ label:"1) Semester GPA — 3h A, 2h B+, 3h A-", expected:3.71, actual:ex1.gpa });
  var ex2 = cumulativeGPA(3.20, 60, ex1.points, ex1.hours);
  tests.push({ label:"2) Cumulative — prev 3.20 / 60h + semester above", expected:3.26, actual:ex2 });
  var ex3 = neededSemesterGPA(3.00, 60, 3.20, 15);
  tests.push({ label:"3) Target — prev 3.00 / 60h → target 3.20 in 15h", expected:4.00, actual:ex3 });

  box.innerHTML = "";
  tests.forEach(function(tc){
    var pass = Math.abs(Number(tc.actual.toFixed(2)) - tc.expected) < 0.005;
    var line = document.createElement("div");
    line.className = "test-line";
    line.innerHTML = "<span>" + tc.label + "<br><small class='muted'>expected " +
      tc.expected.toFixed(2) + " · got " + fmtNum(tc.actual) + "</small></span>" +
      '<span class="st ' + (pass ? "pass" : "fail") + '">' + (pass ? t("testPass") : t("testFail")) + "</span>";
    box.appendChild(line);
  });
}

/* ---------- 10) Init ---------- */
document.addEventListener("DOMContentLoaded", function(){
  courseListEl = $("courseList");
  applyTheme();
  /* Planned hours defaults to this semester's hours until the user types their own plan */
  if(state.plannedHours === ""){
    var totals0 = semesterTotals(state.courses, state.scale);
    if(totals0.hours > 0) state.plannedHours = String(totals0.hours);
  }
  applyLanguage();
  syncInputsFromState();
  renderCourses();
  renderScale();
  bindCourseEvents();
  bindScaleEvents();
  bindActions();
  recalc();

  /* sticky mobile result bar: appears after scrolling past the hero */
  var bar = document.querySelector(".sticky-bar");
  if(bar){
    var onScroll = function(){ bar.classList.toggle("show", window.scrollY > 240); };
    window.addEventListener("scroll", onScroll, { passive:true });
    onScroll();
  }
});
