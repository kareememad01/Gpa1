/**
 * معدلي — Egyptian University GPA Calculator
 * Pure Vanilla JavaScript (no frameworks, no external APIs, no tracking)
 *
 * ============================================================================
 * WORKED EXAMPLES (also executed automatically in the footer verification panel)
 * ============================================================================
 * Example 1 — Semester GPA (Standard 4.0 Scale):
 *   - Course 1: 3 hrs, A  (4.0) => 12.0 pts
 *   - Course 2: 3 hrs, B+ (3.3) =>  9.9 pts
 *   - Course 3: 4 hrs, A- (3.7) => 14.8 pts
 *   - Course 4: 2 hrs, C+ (2.3) =>  4.6 pts
 *   Total Hours = 12, Total Points = 41.3
 *   Expected Semester GPA = 41.3 / 12 = 3.441666... => 3.44
 *
 * Example 2 — Cumulative GPA:
 *   - Previous GPA = 3.20, Previous Hours = 60 => 192.0 pts
 *   - Current Semester = 15 hrs, 54.0 pts (Semester GPA = 3.60)
 *   Total Hours = 75, Total Points = 246.0
 *   Expected Cumulative GPA = 246.0 / 75 = 3.28
 *
 * Example 3 — Target GPA Planner (Achievable):
 *   - Previous GPA = 2.80, Previous Hours = 45 => 126.0 pts
 *   - Planned Term Hours = 15 => Total Hours = 60
 *   - Target Cumulative GPA = 3.00 => Required Total Points = 180.0
 *   - Required Semester Points = 180.0 - 126.0 = 54.0
 *   Expected Required Semester GPA = 54.0 / 15 = 3.60
 *
 * Example 4 — Target GPA Planner (Unreachable in One Term):
 *   - Previous GPA = 2.00, Previous Hours = 90 => 180.0 pts
 *   - Planned Term Hours = 15 => Total Hours = 105
 *   - Target Cumulative GPA = 3.00 => Required Semester GPA = 9.00 (> 4.00)
 *   Expected Max Possible Cumulative GPA = (180.0 + 15 * 4.0) / 105 = 2.29
 * ============================================================================
 */

(function () {
  'use strict';

  /* --------------------------------------------------------------------------
     1. Constants, Default Grade Scales & Translations
     -------------------------------------------------------------------------- */
  const STORAGE_KEY = 'egypt_gpa_calculator_v1';

  const GRADE_ORDER = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'F'];

  const DEFAULT_SCALE = {
    'A+': 4.0,
    'A': 4.0,
    'A-': 3.7,
    'B+': 3.3,
    'B': 3.0,
    'B-': 2.7,
    'C+': 2.3,
    'C': 2.0,
    'C-': 1.7,
    'D+': 1.3,
    'D': 1.0,
    'F': 0.0
  };

  const ALT_SCALE = {
    'A+': 4.0,
    'A': 3.7,
    'A-': 3.4,
    'B+': 3.2,
    'B': 3.0,
    'B-': 2.8,
    'C+': 2.6,
    'C': 2.4,
    'C-': 2.2,
    'D+': 2.0,
    'D': 1.5,
    'F': 0.0
  };

  const I18N = {
    ar: {
      pageTitle: 'معدلي | حاسبة المعدل التراكمي لطلاب الجامعات المصرية',
      skipToMain: 'الانتقال إلى المحتوى الرئيسي',
      brandName: 'معدلي',
      brandTag: 'حاسبة GPA للجامعات المصرية',
      headerActionsAria: 'إعدادات الواجهة',
      scaleSettingsAria: 'فتح إعدادات سلم التقديرات',
      themeToggleAria: 'تبديل الوضع الليلي',
      scaleBtn: 'سلم التقديرات',
      heroBadge: 'نظام الساعات المعتمدة • حفظ تلقائي على جهازك',
      heroTitle: 'احسب معدلك الفصلي والتراكمي بدقة ووضوح',
      heroSubtitle: 'أداة مجانية ومصممة خصيصاً لطلاب الجامعات المصرية لحساب المعدل الفصلي، التراكمي، وتخطيط المعدل المستهدف مع إمكانية تخصيص سلم التقديرات.',
      semesterTitle: 'مواد الفصل الدراسي الحالي',
      semesterDesc: 'أضف موادك، الساعات المعتمدة، والتقدير المتوقع. يمكنك إعادة ترتيب المواد بسهولة.',
      resetBtn: 'إعادة ضبط',
      colCourseName: 'اسم المادة (اختياري)',
      colHours: 'الساعات',
      colGrade: 'التقدير',
      courseListAria: 'قائمة المواد الدراسية',
      addCourseBtn: 'إضافة مادة جديدة',
      cumulativeTitle: 'حساب المعدل التراكمي (Cumulative GPA)',
      cumulativeDesc: 'أدخل معدلك التراكمي السابق ومجموع الساعات المجتازة لدمجها مع الفصل الحالي.',
      optionalTag: 'اختياري',
      prevGpaLabel: 'المعدل التراكمي السابق',
      prevGpaPlaceholder: 'مثال: 3.25',
      prevHoursLabel: 'الساعات المعتمدة السابقة',
      prevHoursPlaceholder: 'مثال: 60',
      targetTitle: 'مخطط المعدل المستهدف',
      targetDesc: 'اعرف المعدل الفصلي المطلوب هذا الترم للوصول إلى المعدل التراكمي الذي تطمح إليه.',
      plannerTag: 'تخطيط',
      targetGpaLabel: 'المعدل التراكمي المستهدف',
      targetGpaPlaceholder: 'مثال: 3.50',
      targetHoursLabel: 'ساعات هذا الفصل (تلقائي من موادك)',
      targetHoursPlaceholder: 'تلقائي',
      resultTitle: 'نتيجة المعدل',
      semesterGpaShort: 'المعدل الفصلي',
      cumulativeGpaShort: 'المعدل التراكمي',
      semesterHoursShort: 'ساعات الفصل',
      totalHoursShort: 'إجمالي الساعات',
      qualityPointsShort: 'نقاط الجودة',
      copyBtn: 'نسخ النتيجة',
      shareBtn: 'مشاركة',
      disclaimerNote: 'ملاحظة: هذه النتائج تقديرية للمساعدة في التخطيط الدراسي؛ المعدل الرسمي المعتمد هو الصادر عن شؤون الطلاب أو نظام جامعتك.',
      mobileBarAria: 'ملخص سريع للمعدل',
      mobileSemLabel: 'الفصلي',
      mobileCumLabel: 'التراكمي',
      copyShortBtn: 'نسخ',
      footerPrivacy: 'تعمل الحاسبة بالكامل داخل متصفحك بدون تتبع أو إعلانات، وتُحفظ بياناتك محلياً على جهازك فقط.',
      testsSummary: 'اختبارات التحقق من الحسابات (أمثلة محلولة)',
      scaleModalTitle: 'إعدادات سلم التقديرات',
      scaleModalSubtitle: 'عدّل نقاط كل تقدير بما يتوافق مع لائحة كليتك أو جامعتك.',
      closeModalAria: 'إغلاق النافذة',
      presetsLabel: 'قوالب سريعة:',
      presetStandard: 'القياسي (A+ = 4.0, A = 4.0)',
      presetAlt: 'بديل (A+ = 4.0, A = 3.7)',
      resetScaleBtn: 'استعادة الافتراضي',
      saveScaleBtn: 'حفظ السلم',
      resetModalTitle: 'تأكيد إعادة الضبط',
      resetModalBody: 'سيتم مسح جميع المواد المدخلة وبيانات المعدل التراكمي والمستهدف والعودة إلى الوضع الافتراضي. هل تريد المتابعة؟',
      cancelBtn: 'إلغاء',
      confirmResetBtn: 'نعم، إعادة ضبط',
      coursePlaceholder: 'مثال: مادة',
      moveUpAria: 'تحريك المادة لأعلى',
      moveDownAria: 'تحريك المادة لأسفل',
      deleteCourseAria: 'حذف المادة',
      courseCount: (n) => (n === 1 ? 'مادة واحدة' : n === 2 ? 'مادتان' : `${n} مواد`),
      errHoursPositive: 'عدد الساعات المعتمدة يجب أن يكون رقماً موجباً أكبر من صفر.',
      errHoursTooLarge: 'عدد الساعات المعتمدة يبدو كبيراً جداً (الحد الأقصى 20 ساعة للمادة).',
      errPrevGpaRange: (max) => `المعدل السابق يجب أن يكون بين 0 و ${max.toFixed(2)}.`,
      errPrevHoursNeg: 'الساعات السابقة يجب أن تكون صفراً أو رقماً موجباً.',
      errPrevPair: 'أدخل الساعات السابقة أيضاً لحساب المعدل التراكمي بدقة.',
      errTargetGpaRange: (max) => `المعدل المستهدف يجب أن يكون بين 0 و ${max.toFixed(2)}.`,
      errTargetHoursPositive: 'ساعات الفصل يجب أن تكون رقماً موجباً أكبر من صفر.',
      errScaleInvalid: 'جميع نقاط التقديرات يجب أن تكون أرقاماً غير سالبة (من 0 إلى 5).',
      targetPrompt: 'أدخل المعدل التراكمي المستهدف أعلاه لمعرفة المعدل الفصلي المطلوب تحقيقه.',
      targetNeedHours: 'أضف مادة واحدة على الأقل أو أدخل عدد ساعات الفصل لحساب المعدل المطلوب.',
      targetAchievable: (req, max, letter) =>
        `للوصول إلى هدفك، تحتاج إلى معدل فصلي لا يقل عن <span class="target-highlight">${req}</span> من ${max} (حوالي تقدير <strong>${letter}</strong>).`,
      targetAlreadyDone: 'ممتاز! معدلك السابق يحقق هذا الهدف بالفعل أو يتجاوزه.',
      targetUnreachable: (req, max, maxCum) =>
        `الوصول لهذا الهدف في فصل واحد يتطلب <span class="target-highlight">${req}</span> وهو أعلى من الحد الأقصى (${max}). أقصى معدل تراكمي يمكنك الوصول إليه هذا الفصل هو <strong>${maxCum}</strong> إذا حققت ${max}.`,
      standingExcellent: 'امتياز',
      standingVeryGood: 'جيد جداً',
      standingGood: 'جيد',
      standingPass: 'مقبول',
      standingProbation: 'ضعيف / إنذار',
      standingNone: 'أضف موادك',
      toastCopied: 'تم نسخ ملخص النتيجة بنجاح',
      toastCopyFailed: 'تعذر النسخ التلقائي، يرجى المحاولة مرة أخرى',
      toastShared: 'تمت مشاركة النتيجة',
      toastScaleSaved: 'تم حفظ سلم التقديرات وتحديث الحسابات',
      toastResetDone: 'تمت إعادة ضبط البيانات بنجاح',
      shareTitle: 'نتيجة حساب المعدل — معدلي',
      shareHeader: 'ملخص المعدل الدراسي (حاسبة معدلي):',
      shareSemGpa: 'المعدل الفصلي',
      shareSemHours: 'ساعات الفصل',
      shareCumGpa: 'المعدل التراكمي',
      shareTotalHours: 'إجمالي الساعات',
      shareCoursesTitle: 'المواد:',
      shareCourseDefault: 'مادة',
      shareHoursUnit: 'س',
      shareDisclaimer: 'ملاحظة: النتيجة تقديرية والمعدل الرسمي هو الصادر عن الجامعة.'
    },
    en: {
      pageTitle: 'Moadaly | GPA Calculator for Egyptian University Students',
      skipToMain: 'Skip to main content',
      brandName: 'Moadaly',
      brandTag: 'Egyptian University GPA Calculator',
      headerActionsAria: 'Interface settings',
      scaleSettingsAria: 'Open grade scale settings',
      themeToggleAria: 'Toggle dark mode',
      scaleBtn: 'Grade Scale',
      heroBadge: 'Credit-Hour System • Auto-saved on your device',
      heroTitle: 'Calculate your Semester & Cumulative GPA with clarity',
      heroSubtitle: 'A free, distraction-free tool built for Egyptian university students to calculate semester GPA, cumulative GPA, and plan target grades with a customizable scale.',
      semesterTitle: 'Current Semester Courses',
      semesterDesc: 'Add your courses, credit hours, and expected grades. Reorder rows anytime.',
      resetBtn: 'Reset',
      colCourseName: 'Course Name (Optional)',
      colHours: 'Credits',
      colGrade: 'Grade',
      courseListAria: 'Course list',
      addCourseBtn: 'Add Course',
      cumulativeTitle: 'Cumulative GPA',
      cumulativeDesc: 'Enter your previous cumulative GPA and completed credit hours to combine with this semester.',
      optionalTag: 'Optional',
      prevGpaLabel: 'Previous Cumulative GPA',
      prevGpaPlaceholder: 'e.g. 3.25',
      prevHoursLabel: 'Previous Credit Hours',
      prevHoursPlaceholder: 'e.g. 60',
      targetTitle: 'Target GPA Planner',
      targetDesc: 'Find out what semester GPA you need this term to reach your desired cumulative GPA.',
      plannerTag: 'Planner',
      targetGpaLabel: 'Target Cumulative GPA',
      targetGpaPlaceholder: 'e.g. 3.50',
      targetHoursLabel: 'This Semester Hours (auto from courses)',
      targetHoursPlaceholder: 'Auto',
      resultTitle: 'GPA Summary',
      semesterGpaShort: 'Semester GPA',
      cumulativeGpaShort: 'Cumulative GPA',
      semesterHoursShort: 'Term Hours',
      totalHoursShort: 'Total Hours',
      qualityPointsShort: 'Quality Points',
      copyBtn: 'Copy Result',
      shareBtn: 'Share',
      disclaimerNote: 'Note: Results are estimates for academic planning. Your official GPA is always the one issued by your university.',
      mobileBarAria: 'Quick GPA summary',
      mobileSemLabel: 'Semester',
      mobileCumLabel: 'Cumulative',
      copyShortBtn: 'Copy',
      footerPrivacy: 'Runs 100% locally in your browser with no trackers or ads. Your data stays on your device.',
      testsSummary: 'Calculation Verification Tests (Worked Examples)',
      scaleModalTitle: 'Grade Scale Settings',
      scaleModalSubtitle: 'Adjust grade point values to match your faculty or university bylaws.',
      closeModalAria: 'Close dialog',
      presetsLabel: 'Quick presets:',
      presetStandard: 'Standard (A+ = 4.0, A = 4.0)',
      presetAlt: 'Alternative (A+ = 4.0, A = 3.7)',
      resetScaleBtn: 'Reset to Default',
      saveScaleBtn: 'Save Scale',
      resetModalTitle: 'Confirm Reset',
      resetModalBody: 'This will clear all entered courses, previous GPA, and target planner values back to default. Continue?',
      cancelBtn: 'Cancel',
      confirmResetBtn: 'Yes, Reset',
      coursePlaceholder: 'e.g. Course',
      moveUpAria: 'Move course up',
      moveDownAria: 'Move course down',
      deleteCourseAria: 'Delete course',
      courseCount: (n) => (n === 1 ? '1 course' : `${n} courses`),
      errHoursPositive: 'Credit hours must be a positive number greater than 0.',
      errHoursTooLarge: 'Credit hours look too high (max 20 credits per course).',
      errPrevGpaRange: (max) => `Previous GPA must be between 0 and ${max.toFixed(2)}.`,
      errPrevHoursNeg: 'Previous credit hours must be 0 or greater.',
      errPrevPair: 'Enter your previous credit hours as well to compute cumulative GPA.',
      errTargetGpaRange: (max) => `Target GPA must be between 0 and ${max.toFixed(2)}.`,
      errTargetHoursPositive: 'Semester hours must be a positive number greater than 0.',
      errScaleInvalid: 'All grade point values must be non-negative numbers (0 to 5).',
      targetPrompt: 'Enter a target cumulative GPA above to see the semester GPA you need.',
      targetNeedHours: 'Add at least one valid course or enter planned semester hours.',
      targetAchievable: (req, max, letter) =>
        `To reach your target, you need a semester GPA of at least <span class="target-highlight">${req}</span> / ${max} (around <strong>${letter}</strong>).`,
      targetAlreadyDone: 'Great news! Your previous GPA already meets or exceeds this target.',
      targetUnreachable: (req, max, maxCum) =>
        `Reaching this target in one term requires <span class="target-highlight">${req}</span>, above the ${max} maximum. The highest cumulative GPA you can reach this term is <strong>${maxCum}</strong> with a ${max} term.`,
      standingExcellent: 'Excellent',
      standingVeryGood: 'Very Good',
      standingGood: 'Good',
      standingPass: 'Pass',
      standingProbation: 'Academic Warning',
      standingNone: 'Add courses',
      toastCopied: 'Result summary copied to clipboard',
      toastCopyFailed: 'Could not copy automatically. Please try again.',
      toastShared: 'Result shared',
      toastScaleSaved: 'Grade scale saved and recalculated',
      toastResetDone: 'Calculator reset to defaults',
      shareTitle: 'GPA Summary — Moadaly',
      shareHeader: 'GPA Summary (Moadaly Calculator):',
      shareSemGpa: 'Semester GPA',
      shareSemHours: 'Semester Hours',
      shareCumGpa: 'Cumulative GPA',
      shareTotalHours: 'Total Hours',
      shareCoursesTitle: 'Courses:',
      shareCourseDefault: 'Course',
      shareHoursUnit: 'cr',
      shareDisclaimer: 'Note: Estimate only. Official GPA is issued by the university.'
    }
  };

  /* --------------------------------------------------------------------------
     2. Pure Calculation Functions (Testable & Deterministic)
     -------------------------------------------------------------------------- */

  /**
   * Returns the maximum possible GPA value in a given scale.
   */
  function getMaxScale(scale) {
    const vals = Object.values(scale).filter((v) => typeof v === 'number' && !Number.isNaN(v));
    return vals.length ? Math.max(...vals) : 4.0;
  }

  /**
   * Calculates Semester GPA from an array of courses and a grade scale map.
   * Ignores invalid courses (hours <= 0 or missing grade).
   */
  function calculateSemesterGPA(courses, scale) {
    let totalHours = 0;
    let totalPoints = 0;

    for (const course of courses) {
      const hours = Number(course.hours);
      const pts = scale[course.grade];
      if (Number.isFinite(hours) && hours > 0 && hours <= 20 && Number.isFinite(pts)) {
        totalHours += hours;
        totalPoints += hours * pts;
      }
    }

    const gpa = totalHours > 0 ? totalPoints / totalHours : 0;
    return {
      gpa,
      totalHours,
      totalPoints
    };
  }

  /**
   * Combines previous cumulative GPA/hours with current semester totals.
   */
  function calculateCumulativeGPA(prevGpa, prevHours, semPoints, semHours) {
    const validPrevHours = Number.isFinite(prevHours) && prevHours > 0 ? prevHours : 0;
    const validPrevGpa = Number.isFinite(prevGpa) && prevGpa >= 0 ? prevGpa : 0;
    const totalHours = validPrevHours + semHours;

    if (totalHours <= 0) {
      return { gpa: null, totalHours: 0, totalPoints: 0 };
    }

    const totalPoints = validPrevGpa * validPrevHours + semPoints;
    return {
      gpa: totalPoints / totalHours,
      totalHours,
      totalPoints
    };
  }

  /**
   * Calculates the semester GPA required to reach targetGpa given previous stats
   * and planned current semester hours.
   */
  function calculateRequiredSemesterGPA(prevGpa, prevHours, termHours, targetGpa, maxScale) {
    if (!Number.isFinite(termHours) || termHours <= 0) {
      return { status: 'no-hours', requiredGpa: null, maxPossibleCumulative: null };
    }

    const validPrevHours = Number.isFinite(prevHours) && prevHours > 0 ? prevHours : 0;
    const validPrevGpa = Number.isFinite(prevGpa) && prevGpa >= 0 ? prevGpa : 0;
    const totalHours = validPrevHours + termHours;

    const requiredTotalPoints = targetGpa * totalHours;
    const currentPrevPoints = validPrevGpa * validPrevHours;
    const requiredSemesterPoints = requiredTotalPoints - currentPrevPoints;
    const requiredGpa = requiredSemesterPoints / termHours;

    const maxPossibleCumulative = (currentPrevPoints + termHours * maxScale) / totalHours;

    if (requiredGpa <= 0) {
      return { status: 'already-met', requiredGpa: 0, maxPossibleCumulative };
    }
    if (requiredGpa > maxScale + 1e-9) {
      return { status: 'unreachable', requiredGpa, maxPossibleCumulative };
    }
    return { status: 'achievable', requiredGpa, maxPossibleCumulative };
  }

  /**
   * Finds the closest letter grade in the active scale for a numeric GPA.
   */
  function getClosestGradeLetter(gpa, scale) {
    let bestLetter = 'F';
    let minDiff = Infinity;
    for (const letter of GRADE_ORDER) {
      const pts = scale[letter];
      if (!Number.isFinite(pts)) continue;
      const diff = Math.abs(pts - gpa);
      if (diff < minDiff) {
        minDiff = diff;
        bestLetter = letter;
      }
    }
    return bestLetter;
  }

  /* --------------------------------------------------------------------------
     3. Application State & Persistence
     -------------------------------------------------------------------------- */
  function createDefaultCourses(lang) {
    if (lang === 'en') {
      return [
        { id: uid(), name: 'Programming I', hours: '3', grade: 'A-' },
        { id: uid(), name: 'Engineering Math', hours: '3', grade: 'B+' },
        { id: uid(), name: 'General Physics', hours: '2', grade: 'A' },
        { id: uid(), name: 'English Language', hours: '2', grade: 'B' }
      ];
    }
    return [
      { id: uid(), name: 'برمجة 1', hours: '3', grade: 'A-' },
      { id: uid(), name: 'رياضيات', hours: '3', grade: 'B+' },
      { id: uid(), name: 'فيزياء عامة', hours: '2', grade: 'A' },
      { id: uid(), name: 'لغة إنجليزية', hours: '2', grade: 'B' }
    ];
  }

  function uid() {
    return 'c_' + Math.random().toString(36).slice(2, 9);
  }

  function getInitialTheme() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  let state = {
    lang: 'ar',
    theme: getInitialTheme(),
    scale: { ...DEFAULT_SCALE },
    courses: createDefaultCourses('ar'),
    prevGpa: '',
    prevHours: '',
    targetGpa: '',
    targetHoursOverride: ''
  };

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (parsed.lang === 'ar' || parsed.lang === 'en') state.lang = parsed.lang;
        if (parsed.theme === 'light' || parsed.theme === 'dark') state.theme = parsed.theme;
        if (parsed.scale && typeof parsed.scale === 'object') {
          const merged = { ...DEFAULT_SCALE };
          for (const g of GRADE_ORDER) {
            const val = Number(parsed.scale[g]);
            if (Number.isFinite(val) && val >= 0 && val <= 5) merged[g] = val;
          }
          state.scale = merged;
        }
        if (Array.isArray(parsed.courses) && parsed.courses.length > 0) {
          state.courses = parsed.courses.map((c) => ({
            id: c.id || uid(),
            name: typeof c.name === 'string' ? c.name : '',
            hours: c.hours !== undefined ? String(c.hours) : '3',
            grade: GRADE_ORDER.includes(c.grade) ? c.grade : 'B'
          }));
        }
        if (typeof parsed.prevGpa === 'string') state.prevGpa = parsed.prevGpa;
        if (typeof parsed.prevHours === 'string') state.prevHours = parsed.prevHours;
        if (typeof parsed.targetGpa === 'string') state.targetGpa = parsed.targetGpa;
        if (typeof parsed.targetHoursOverride === 'string') {
          state.targetHoursOverride = parsed.targetHoursOverride;
        }
      }
    } catch (_) {
      // localStorage may be unavailable in restricted contexts; continue in memory
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Safely ignore storage quota or privacy mode errors
    }
  }

  /* --------------------------------------------------------------------------
     4. DOM References
     -------------------------------------------------------------------------- */
  const els = {
    courseList: document.getElementById('course-list'),
    courseCountPill: document.getElementById('course-count-pill'),
    btnAddCourse: document.getElementById('btn-add-course'),
    btnReset: document.getElementById('btn-reset'),
    btnLangToggle: document.getElementById('btn-lang-toggle'),
    langToggleText: document.getElementById('lang-toggle-text'),
    btnThemeToggle: document.getElementById('btn-theme-toggle'),
    prevGpa: document.getElementById('prev-gpa'),
    prevHours: document.getElementById('prev-hours'),
    prevGpaError: document.getElementById('prev-gpa-error'),
    prevHoursError: document.getElementById('prev-hours-error'),
    targetGpa: document.getElementById('target-gpa'),
    targetHours: document.getElementById('target-hours'),
    targetGpaError: document.getElementById('target-gpa-error'),
    targetHoursError: document.getElementById('target-hours-error'),
    targetResult: document.getElementById('target-result'),
    standingBadge: document.getElementById('standing-badge'),
    activeScalePill: document.getElementById('active-scale-pill'),
    gaugeProgress: document.getElementById('gauge-progress'),
    semesterGpaValue: document.getElementById('semester-gpa-value'),
    semesterLetterValue: document.getElementById('semester-letter-value'),
    cumulativeGpaValue: document.getElementById('cumulative-gpa-value'),
    semesterHoursValue: document.getElementById('semester-hours-value'),
    totalHoursValue: document.getElementById('total-hours-value'),
    qualityPointsValue: document.getElementById('quality-points-value'),
    mobileSemGpa: document.getElementById('mobile-sem-gpa'),
    mobileCumGpa: document.getElementById('mobile-cum-gpa'),
    btnCopyResult: document.getElementById('btn-copy-result'),
    btnShareResult: document.getElementById('btn-share-result'),
    btnMobileCopy: document.getElementById('btn-mobile-copy'),
    scaleModal: document.getElementById('scale-modal'),
    scaleGrid: document.getElementById('scale-grid'),
    scaleError: document.getElementById('scale-error'),
    btnOpenScale: document.getElementById('btn-open-scale'),
    btnCloseScale: document.getElementById('btn-close-scale'),
    btnSaveScale: document.getElementById('btn-save-scale'),
    btnResetScale: document.getElementById('btn-reset-scale'),
    presetStandard: document.getElementById('preset-standard'),
    presetAlt: document.getElementById('preset-alt'),
    resetModal: document.getElementById('reset-modal'),
    btnCancelReset: document.getElementById('btn-cancel-reset'),
    btnCancelResetX: document.getElementById('btn-cancel-reset-x'),
    btnConfirmReset: document.getElementById('btn-confirm-reset'),
    toast: document.getElementById('toast'),
    testsOutput: document.getElementById('tests-output')
  };

  /* --------------------------------------------------------------------------
     5. Smooth Number Count-Up Animation
     -------------------------------------------------------------------------- */
  const animatedNumbers = new Map();

  function animateNumber(element, targetVal, decimals) {
    if (!element) return;
    const prev = animatedNumbers.get(element);
    if (prev && prev.rafId) cancelAnimationFrame(prev.rafId);

    const startVal = prev && Number.isFinite(prev.current) ? prev.current : 0;
    const duration = 320;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (targetVal - startVal) * eased;
      element.textContent = current.toFixed(decimals);
      animatedNumbers.set(element, { current, rafId: progress < 1 ? requestAnimationFrame(step) : null });
    }

    if (Math.abs(targetVal - startVal) < 0.001) {
      element.textContent = targetVal.toFixed(decimals);
      animatedNumbers.set(element, { current: targetVal, rafId: null });
      return;
    }

    const rafId = requestAnimationFrame(step);
    animatedNumbers.set(element, { current: startVal, rafId });
  }

  /* --------------------------------------------------------------------------
     6. Rendering: Language, Theme, Courses & Calculations
     -------------------------------------------------------------------------- */
  function t(key) {
    return I18N[state.lang][key];
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    els.btnThemeToggle.setAttribute('aria-pressed', state.theme === 'dark' ? 'true' : 'false');
  }

  function applyLanguage() {
    const isAr = state.lang === 'ar';
    document.documentElement.lang = state.lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.title = t('pageTitle');
    els.langToggleText.textContent = isAr ? 'EN' : 'عربي';
    els.btnLangToggle.setAttribute('aria-label', isAr ? 'Switch to English' : 'التبديل إلى العربية');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (typeof I18N[state.lang][key] === 'string') {
        el.textContent = I18N[state.lang][key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (typeof I18N[state.lang][key] === 'string') {
        el.setAttribute('placeholder', I18N[state.lang][key]);
      }
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (typeof I18N[state.lang][key] === 'string') {
        el.setAttribute('aria-label', I18N[state.lang][key]);
      }
    });

    renderCourses();
    recalculateAll();
    renderVerificationTests();
  }

  function validateCourseHours(raw) {
    if (raw === '' || raw === null || raw === undefined) {
      return t('errHoursPositive');
    }
    const num = Number(raw);
    if (!Number.isFinite(num) || num <= 0) {
      return t('errHoursPositive');
    }
    if (num > 20) {
      return t('errHoursTooLarge');
    }
    return '';
  }

  let draggedCourseId = null;

  function renderCourses() {
    const frag = document.createDocumentFragment();
    const total = state.courses.length;

    state.courses.forEach((course, index) => {
      const row = document.createElement('div');
      row.className = 'course-row';
      row.setAttribute('role', 'listitem');
      row.dataset.id = course.id;
      row.draggable = true;

      const hoursErr = validateCourseHours(course.hours);
      if (hoursErr) row.classList.add('is-invalid');

      const gradeOptions = GRADE_ORDER.map((letter) => {
        const pts = state.scale[letter];
        const selected = course.grade === letter ? 'selected' : '';
        return `<option value="${letter}" ${selected}>${letter} (${pts.toFixed(2)})</option>`;
      }).join('');

      row.innerHTML = `
        <div class="course-row-top">
          <div class="reorder-group">
            <button type="button" class="row-icon-btn move-up-btn" ${index === 0 ? 'disabled' : ''} aria-label="${t('moveUpAria')}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>
            </button>
            <button type="button" class="row-icon-btn move-down-btn" ${index === total - 1 ? 'disabled' : ''} aria-label="${t('moveDownAria')}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
          </div>
          <button type="button" class="row-icon-btn delete-btn" aria-label="${t('deleteCourseAria')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6"/><path d="M14 11v6"/>
            </svg>
          </button>
        </div>

        <div class="course-name-wrap">
          <label class="mobile-field-label" for="name-${course.id}">${t('colCourseName')}</label>
          <input
            type="text"
            id="name-${course.id}"
            class="input course-name-input"
            value="${escapeHtml(course.name)}"
            placeholder="${t('coursePlaceholder')} ${index + 1}"
            maxlength="60"
          />
        </div>

        <div class="course-hours-wrap">
          <label class="mobile-field-label" for="hours-${course.id}">${t('colHours')}</label>
          <input
            type="number"
            id="hours-${course.id}"
            class="input course-hours-input"
            inputmode="decimal"
            step="0.5"
            min="0.5"
            max="20"
            value="${escapeHtml(course.hours)}"
            aria-invalid="${hoursErr ? 'true' : 'false'}"
            aria-describedby="err-${course.id}"
          />
        </div>

        <div class="course-grade-wrap">
          <label class="mobile-field-label" for="grade-${course.id}">${t('colGrade')}</label>
          <select id="grade-${course.id}" class="select course-grade-select" aria-label="${t('colGrade')}">
            ${gradeOptions}
          </select>
        </div>

        <p id="err-${course.id}" class="course-row-error" role="alert">${hoursErr}</p>
      `;

      // Drag-and-drop handlers for desktop reordering
      row.addEventListener('dragstart', (e) => {
        draggedCourseId = course.id;
        row.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', course.id);
        }
      });

      row.addEventListener('dragend', () => {
        draggedCourseId = null;
        row.classList.remove('is-dragging');
        els.courseList.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
      });

      row.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (draggedCourseId && draggedCourseId !== course.id) {
          row.classList.add('drag-over');
        }
      });

      row.addEventListener('dragleave', () => {
        row.classList.remove('drag-over');
      });

      row.addEventListener('drop', (e) => {
        e.preventDefault();
        row.classList.remove('drag-over');
        if (!draggedCourseId || draggedCourseId === course.id) return;
        const fromIdx = state.courses.findIndex((c) => c.id === draggedCourseId);
        const toIdx = state.courses.findIndex((c) => c.id === course.id);
        if (fromIdx > -1 && toIdx > -1) {
          const [moved] = state.courses.splice(fromIdx, 1);
          state.courses.splice(toIdx, 0, moved);
          saveState();
          renderCourses();
          recalculateAll();
        }
      });

      frag.appendChild(row);
    });

    els.courseList.innerHTML = '';
    els.courseList.appendChild(frag);
    els.courseCountPill.textContent = I18N[state.lang].courseCount(total);
  }

  function getStandingLabel(gpa, maxScale, hasHours) {
    if (!hasHours) return t('standingNone');
    const ratio = maxScale > 0 ? gpa / maxScale : 0;
    if (ratio >= 0.85) return t('standingExcellent');
    if (ratio >= 0.75) return t('standingVeryGood');
    if (ratio >= 0.625) return t('standingGood');
    if (ratio >= 0.5) return t('standingPass');
    return t('standingProbation');
  }

  function formatHours(num) {
    return Number.isInteger(num) ? String(num) : num.toFixed(1);
  }

  function recalculateAll() {
    const maxScale = getMaxScale(state.scale);
    els.activeScalePill.textContent = maxScale.toFixed(2);
    els.prevGpa.setAttribute('max', maxScale.toFixed(2));
    els.targetGpa.setAttribute('max', maxScale.toFixed(2));

    // 1. Semester GPA
    const sem = calculateSemesterGPA(state.courses, state.scale);
    const hasSemHours = sem.totalHours > 0;

    animateNumber(els.semesterGpaValue, hasSemHours ? sem.gpa : 0, 2);
    els.semesterLetterValue.textContent = hasSemHours ? getClosestGradeLetter(sem.gpa, state.scale) : '—';
    els.semesterHoursValue.textContent = formatHours(sem.totalHours);
    els.qualityPointsValue.textContent = sem.totalPoints.toFixed(2);
    els.mobileSemGpa.textContent = (hasSemHours ? sem.gpa : 0).toFixed(2);

    // Update circular gauge
    const circumference = 2 * Math.PI * 58; // ~364.42
    const pct = hasSemHours && maxScale > 0 ? Math.min(Math.max(sem.gpa / maxScale, 0), 1) : 0;
    els.gaugeProgress.style.strokeDasharray = circumference.toFixed(2);
    els.gaugeProgress.style.strokeDashoffset = (circumference * (1 - pct)).toFixed(2);
    els.gaugeProgress.style.stroke = pct >= 0.85 ? '#F5B942' : pct >= 0.5 ? '#2DD4BF' : '#F87171';

    // 2. Validate & Calculate Cumulative GPA
    let prevGpaVal = null;
    let prevHoursVal = null;
    let prevValid = true;

    els.prevGpaError.textContent = '';
    els.prevHoursError.textContent = '';
    els.prevGpa.setAttribute('aria-invalid', 'false');
    els.prevHours.setAttribute('aria-invalid', 'false');

    const hasPrevGpaStr = state.prevGpa.trim() !== '';
    const hasPrevHoursStr = state.prevHours.trim() !== '';

    if (hasPrevGpaStr) {
      const n = Number(state.prevGpa);
      if (!Number.isFinite(n) || n < 0 || n > maxScale) {
        els.prevGpaError.textContent = I18N[state.lang].errPrevGpaRange(maxScale);
        els.prevGpa.setAttribute('aria-invalid', 'true');
        prevValid = false;
      } else {
        prevGpaVal = n;
      }
    }

    if (hasPrevHoursStr) {
      const n = Number(state.prevHours);
      if (!Number.isFinite(n) || n < 0) {
        els.prevHoursError.textContent = t('errPrevHoursNeg');
        els.prevHours.setAttribute('aria-invalid', 'true');
        prevValid = false;
      } else {
        prevHoursVal = n;
      }
    }

    if (prevValid && hasPrevGpaStr && !hasPrevHoursStr) {
      els.prevHoursError.textContent = t('errPrevPair');
      prevValid = false;
    }

    let cum = { gpa: null, totalHours: sem.totalHours };
    if (prevValid && prevGpaVal !== null && prevHoursVal !== null && prevHoursVal > 0) {
      cum = calculateCumulativeGPA(prevGpaVal, prevHoursVal, sem.totalPoints, sem.totalHours);
      els.cumulativeGpaValue.textContent = cum.gpa !== null ? cum.gpa.toFixed(2) : '—';
      els.mobileCumGpa.textContent = cum.gpa !== null ? cum.gpa.toFixed(2) : '—';
      els.totalHoursValue.textContent = formatHours(cum.totalHours);
      els.standingBadge.textContent = getStandingLabel(cum.gpa, maxScale, cum.totalHours > 0);
    } else {
      els.cumulativeGpaValue.textContent = hasSemHours ? sem.gpa.toFixed(2) : '—';
      els.mobileCumGpa.textContent = hasSemHours ? sem.gpa.toFixed(2) : '—';
      els.totalHoursValue.textContent = formatHours(sem.totalHours);
      els.standingBadge.textContent = getStandingLabel(sem.gpa, maxScale, hasSemHours);
    }

    // 3. Target GPA Planner
    renderTargetPlanner(prevValid ? prevGpaVal : 0, prevValid ? prevHoursVal : 0, sem.totalHours, maxScale);
  }

  function renderTargetPlanner(prevGpa, prevHours, currentSemHours, maxScale) {
    els.targetGpaError.textContent = '';
    els.targetHoursError.textContent = '';
    els.targetGpa.setAttribute('aria-invalid', 'false');
    els.targetHours.setAttribute('aria-invalid', 'false');

    // Sync placeholder to show automatic semester hours
    els.targetHours.setAttribute(
      'placeholder',
      currentSemHours > 0
        ? `${t('targetHoursPlaceholder')} (${formatHours(currentSemHours)})`
        : t('targetHoursPlaceholder')
    );

    const targetStr = state.targetGpa.trim();
    const overrideStr = state.targetHoursOverride.trim();

    let termHours = currentSemHours;
    if (overrideStr !== '') {
      const n = Number(overrideStr);
      if (!Number.isFinite(n) || n <= 0) {
        els.targetHoursError.textContent = t('errTargetHoursPositive');
        els.targetHours.setAttribute('aria-invalid', 'true');
        els.targetResult.className = 'target-result';
        els.targetResult.textContent = t('targetNeedHours');
        return;
      }
      termHours = n;
    }

    if (targetStr === '') {
      els.targetResult.className = 'target-result';
      els.targetResult.textContent = t('targetPrompt');
      return;
    }

    const targetVal = Number(targetStr);
    if (!Number.isFinite(targetVal) || targetVal < 0 || targetVal > maxScale) {
      els.targetGpaError.textContent = I18N[state.lang].errTargetGpaRange(maxScale);
      els.targetGpa.setAttribute('aria-invalid', 'true');
      els.targetResult.className = 'target-result';
      els.targetResult.textContent = t('targetPrompt');
      return;
    }

    const plan = calculateRequiredSemesterGPA(prevGpa || 0, prevHours || 0, termHours, targetVal, maxScale);

    if (plan.status === 'no-hours') {
      els.targetResult.className = 'target-result';
      els.targetResult.textContent = t('targetNeedHours');
      return;
    }

    if (plan.status === 'already-met') {
      els.targetResult.className = 'target-result is-done';
      els.targetResult.textContent = t('targetAlreadyDone');
      return;
    }

    if (plan.status === 'unreachable') {
      els.targetResult.className = 'target-result is-unreachable';
      els.targetResult.innerHTML = I18N[state.lang].targetUnreachable(
        plan.requiredGpa.toFixed(2),
        maxScale.toFixed(2),
        plan.maxPossibleCumulative.toFixed(2)
      );
      return;
    }

    const closest = getClosestGradeLetter(plan.requiredGpa, state.scale);
    const barPct = Math.min(Math.max((plan.requiredGpa / maxScale) * 100, 4), 100);
    els.targetResult.className = 'target-result is-achievable';
    els.targetResult.innerHTML = `
      <div>${I18N[state.lang].targetAchievable(plan.requiredGpa.toFixed(2), maxScale.toFixed(2), closest)}</div>
      <div class="target-bar-track" aria-hidden="true">
        <div class="target-bar-fill" style="width: ${barPct.toFixed(1)}%"></div>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     7. Copy & Share Summary
     -------------------------------------------------------------------------- */
  function buildSummaryText() {
    const maxScale = getMaxScale(state.scale);
    const sem = calculateSemesterGPA(state.courses, state.scale);
    const lines = [
      t('shareHeader'),
      `${t('shareSemGpa')}: ${sem.gpa.toFixed(2)} / ${maxScale.toFixed(2)} (${formatHours(sem.totalHours)} ${t('shareHoursUnit')})`
    ];

    const pGpa = Number(state.prevGpa);
    const pHrs = Number(state.prevHours);
    if (state.prevGpa.trim() !== '' && state.prevHours.trim() !== '' && Number.isFinite(pGpa) && Number.isFinite(pHrs) && pHrs > 0) {
      const cum = calculateCumulativeGPA(pGpa, pHrs, sem.totalPoints, sem.totalHours);
      lines.push(`${t('shareCumGpa')}: ${cum.gpa.toFixed(2)} / ${maxScale.toFixed(2)} (${formatHours(cum.totalHours)} ${t('shareHoursUnit')})`);
    }

    if (state.courses.length > 0) {
      lines.push('', t('shareCoursesTitle'));
      state.courses.forEach((c, i) => {
        const name = c.name.trim() || `${t('shareCourseDefault')} ${i + 1}`;
        lines.push(`- ${name}: ${c.hours || 0} ${t('shareHoursUnit')} | ${c.grade}`);
      });
    }

    lines.push('', t('shareDisclaimer'));
    return lines.join('\n');
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    if (!ok) throw new Error('Copy failed');
  }

  let toastTimer = null;
  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2800);
  }

  function handleCopy() {
    const text = buildSummaryText();
    copyToClipboard(text)
      .then(() => showToast(t('toastCopied')))
      .catch(() => showToast(t('toastCopyFailed')));
  }

  function handleShare() {
    const text = buildSummaryText();
    if (navigator.share) {
      navigator
        .share({ title: t('shareTitle'), text })
        .then(() => showToast(t('toastShared')))
        .catch(() => {
          // User cancelled share sheet; do nothing
        });
    } else {
      handleCopy();
    }
  }

  /* --------------------------------------------------------------------------
     8. Modals: Grade Scale Settings & Reset Confirmation
     -------------------------------------------------------------------------- */
  function openScaleModal() {
    els.scaleError.textContent = '';
    renderScaleEditor(state.scale);
    els.scaleModal.hidden = false;
    const firstInput = els.scaleGrid.querySelector('input');
    if (firstInput) firstInput.focus();
  }

  function closeScaleModal() {
    els.scaleModal.hidden = true;
    els.btnOpenScale.focus();
  }

  function renderScaleEditor(scaleObj) {
    els.scaleGrid.innerHTML = GRADE_ORDER.map((letter) => `
      <label class="scale-item">
        <span class="scale-letter">${letter}</span>
        <input
          type="number"
          class="scale-input"
          data-grade="${letter}"
          step="0.1"
          min="0"
          max="5"
          value="${Number(scaleObj[letter]).toFixed(2)}"
          aria-label="${letter}"
        />
      </label>
    `).join('');
  }

  function saveScaleFromModal() {
    const inputs = els.scaleGrid.querySelectorAll('.scale-input');
    const nextScale = {};
    for (const input of inputs) {
      const grade = input.dataset.grade;
      const val = Number(input.value);
      if (!Number.isFinite(val) || val < 0 || val > 5) {
        els.scaleError.textContent = t('errScaleInvalid');
        input.focus();
        return;
      }
      nextScale[grade] = Math.round(val * 100) / 100;
    }

    state.scale = nextScale;
    saveState();
    renderCourses();
    recalculateAll();
    closeScaleModal();
    showToast(t('toastScaleSaved'));
  }

  function openResetModal() {
    els.resetModal.hidden = false;
    els.btnCancelReset.focus();
  }

  function closeResetModal() {
    els.resetModal.hidden = true;
    els.btnReset.focus();
  }

  function confirmReset() {
    state.courses = createDefaultCourses(state.lang);
    state.prevGpa = '';
    state.prevHours = '';
    state.targetGpa = '';
    state.targetHoursOverride = '';
    els.prevGpa.value = '';
    els.prevHours.value = '';
    els.targetGpa.value = '';
    els.targetHours.value = '';
    saveState();
    renderCourses();
    recalculateAll();
    closeResetModal();
    showToast(t('toastResetDone'));
  }

  /* --------------------------------------------------------------------------
     9. Automated Verification Tests (4 Worked Examples)
     -------------------------------------------------------------------------- */
  function runWorkedExampleTests() {
    const ex1 = calculateSemesterGPA(
      [
        { hours: 3, grade: 'A' },
        { hours: 3, grade: 'B+' },
        { hours: 4, grade: 'A-' },
        { hours: 2, grade: 'C+' }
      ],
      DEFAULT_SCALE
    );
    const ex2 = calculateCumulativeGPA(3.2, 60, 54.0, 15);
    const ex3 = calculateRequiredSemesterGPA(2.8, 45, 15, 3.0, 4.0);
    const ex4 = calculateRequiredSemesterGPA(2.0, 90, 15, 3.0, 4.0);

    return [
      {
        nameAr: 'مثال 1 — المعدل الفصلي (3 A + 3 B+ + 4 A- + 2 C+)',
        nameEn: 'Example 1 — Semester GPA (3 A, 3 B+, 4 A-, 2 C+)',
        expected: '3.44',
        actual: ex1.gpa.toFixed(2),
        pass: Math.abs(ex1.gpa - 41.3 / 12) < 1e-6 && ex1.totalHours === 12
      },
      {
        nameAr: 'مثال 2 — المعدل التراكمي (سابق 3.20 × 60س + فصل 3.60 × 15س)',
        nameEn: 'Example 2 — Cumulative GPA (Prev 3.20 × 60cr + Term 3.60 × 15cr)',
        expected: '3.28',
        actual: ex2.gpa.toFixed(2),
        pass: Math.abs(ex2.gpa - 3.28) < 1e-6 && ex2.totalHours === 75
      },
      {
        nameAr: 'مثال 3 — المعدل المستهدف (سابق 2.80 × 45س، هدف 3.00 في 15س)',
        nameEn: 'Example 3 — Target GPA (Prev 2.80 × 45cr, Target 3.00 in 15cr)',
        expected: '3.60',
        actual: ex3.requiredGpa.toFixed(2),
        pass: ex3.status === 'achievable' && Math.abs(ex3.requiredGpa - 3.6) < 1e-6
      },
      {
        nameAr: 'مثال 4 — هدف غير ممكن في فصل واحد (سابق 2.00 × 90س، هدف 3.00)',
        nameEn: 'Example 4 — Unreachable Target (Prev 2.00 × 90cr, Target 3.00)',
        expected: 'Max 2.29',
        actual: `Max ${ex4.maxPossibleCumulative.toFixed(2)}`,
        pass: ex4.status === 'unreachable' && Math.abs(ex4.maxPossibleCumulative - 240 / 105) < 1e-6
      }
    ];
  }

  function renderVerificationTests() {
    const results = runWorkedExampleTests();
    const isAr = state.lang === 'ar';
    els.testsOutput.innerHTML = results
      .map((r) => `
        <div class="test-item">
          <span>${isAr ? r.nameAr : r.nameEn} — <strong>${r.actual}</strong></span>
          <span class="test-badge ${r.pass ? 'pass' : 'fail'}">${r.pass ? 'PASS' : 'FAIL'}</span>
        </div>
      `)
      .join('');
  }

  /* --------------------------------------------------------------------------
     10. Helpers, Scroll Reveal & Event Binding
     -------------------------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    items.forEach((el) => observer.observe(el));
  }

  function bindEvents() {
    // Event delegation for course list inputs & buttons
    els.courseList.addEventListener('input', (e) => {
      const row = e.target.closest('.course-row');
      if (!row) return;
      const course = state.courses.find((c) => c.id === row.dataset.id);
      if (!course) return;

      if (e.target.classList.contains('course-name-input')) {
        course.name = e.target.value;
      } else if (e.target.classList.contains('course-hours-input')) {
        course.hours = e.target.value;
        const err = validateCourseHours(course.hours);
        row.classList.toggle('is-invalid', Boolean(err));
        e.target.setAttribute('aria-invalid', err ? 'true' : 'false');
        const errEl = row.querySelector('.course-row-error');
        if (errEl) errEl.textContent = err;
      }
      saveState();
      recalculateAll();
    });

    els.courseList.addEventListener('change', (e) => {
      const row = e.target.closest('.course-row');
      if (!row) return;
      const course = state.courses.find((c) => c.id === row.dataset.id);
      if (!course) return;

      if (e.target.classList.contains('course-grade-select')) {
        course.grade = e.target.value;
        saveState();
        recalculateAll();
      }
    });

    els.courseList.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      const row = e.target.closest('.course-row');
      if (!btn || !row) return;
      const idx = state.courses.findIndex((c) => c.id === row.dataset.id);
      if (idx === -1) return;

      if (btn.classList.contains('delete-btn')) {
        state.courses.splice(idx, 1);
        saveState();
        renderCourses();
        recalculateAll();
      } else if (btn.classList.contains('move-up-btn') && idx > 0) {
        const tmp = state.courses[idx - 1];
        state.courses[idx - 1] = state.courses[idx];
        state.courses[idx] = tmp;
        saveState();
        renderCourses();
        recalculateAll();
      } else if (btn.classList.contains('move-down-btn') && idx < state.courses.length - 1) {
        const tmp = state.courses[idx + 1];
        state.courses[idx + 1] = state.courses[idx];
        state.courses[idx] = tmp;
        saveState();
        renderCourses();
        recalculateAll();
      }
    });

    // Add Course
    els.btnAddCourse.addEventListener('click', () => {
      const newCourse = { id: uid(), name: '', hours: '3', grade: 'B+' };
      state.courses.push(newCourse);
      saveState();
      renderCourses();
      recalculateAll();
      const nameInput = document.getElementById(`name-${newCourse.id}`);
      if (nameInput) nameInput.focus();
    });

    // Cumulative & Target Inputs
    els.prevGpa.addEventListener('input', () => {
      state.prevGpa = els.prevGpa.value;
      saveState();
      recalculateAll();
    });

    els.prevHours.addEventListener('input', () => {
      state.prevHours = els.prevHours.value;
      saveState();
      recalculateAll();
    });

    els.targetGpa.addEventListener('input', () => {
      state.targetGpa = els.targetGpa.value;
      saveState();
      recalculateAll();
    });

    els.targetHours.addEventListener('input', () => {
      state.targetHoursOverride = els.targetHours.value;
      saveState();
      recalculateAll();
    });

    // Header Toggles
    els.btnLangToggle.addEventListener('click', () => {
      state.lang = state.lang === 'ar' ? 'en' : 'ar';
      saveState();
      applyLanguage();
    });

    els.btnThemeToggle.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme();
    });

    // Copy & Share
    els.btnCopyResult.addEventListener('click', handleCopy);
    els.btnMobileCopy.addEventListener('click', handleCopy);
    els.btnShareResult.addEventListener('click', handleShare);

    // Grade Scale Modal
    els.btnOpenScale.addEventListener('click', openScaleModal);
    els.btnCloseScale.addEventListener('click', closeScaleModal);
    els.btnSaveScale.addEventListener('click', saveScaleFromModal);
    els.btnResetScale.addEventListener('click', () => {
      els.scaleError.textContent = '';
      renderScaleEditor(DEFAULT_SCALE);
    });
    els.presetStandard.addEventListener('click', () => {
      els.scaleError.textContent = '';
      renderScaleEditor(DEFAULT_SCALE);
    });
    els.presetAlt.addEventListener('click', () => {
      els.scaleError.textContent = '';
      renderScaleEditor(ALT_SCALE);
    });
    els.scaleModal.addEventListener('click', (e) => {
      if (e.target === els.scaleModal) closeScaleModal();
    });

    // Reset Confirmation Modal
    els.btnReset.addEventListener('click', openResetModal);
    els.btnCancelReset.addEventListener('click', closeResetModal);
    els.btnCancelResetX.addEventListener('click', closeResetModal);
    els.btnConfirmReset.addEventListener('click', confirmReset);
    els.resetModal.addEventListener('click', (e) => {
      if (e.target === els.resetModal) closeResetModal();
    });

    // Escape key closes open modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!els.scaleModal.hidden) closeScaleModal();
        if (!els.resetModal.hidden) closeResetModal();
      }
    });
  }

  /* --------------------------------------------------------------------------
     11. Initialize App
     -------------------------------------------------------------------------- */
  function init() {
    loadState();
    applyTheme();
    els.prevGpa.value = state.prevGpa;
    els.prevHours.value = state.prevHours;
    els.targetGpa.value = state.targetGpa;
    els.targetHours.value = state.targetHoursOverride;
    bindEvents();
    applyLanguage();
    initScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
