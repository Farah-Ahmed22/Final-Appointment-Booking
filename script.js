  /* =====================================
   1. بيانات المساقات والمحاضرين
===================================== */

const courses = [
    {
        id: 1,
        name: "تصميم وإدارة مواقع الإنترنت 1",
        lecturers: [
            {
                id: 1,
                name: "أ. أسامة إنشاصي",
                days: ["الأحد", "الثلاثاء"]
            },
            {
                id: 2,
                name: "أ. أحمد محمد",
                days: ["الاثنين", "الأربعاء"]
            }
        ]
    },
    {
        id: 2,
        name: "قواعد البيانات",
        lecturers: [
            {
                id: 3,
                name: "أ. محمد علي",
                days: ["الأحد", "الأربعاء"]
            },
            {
                id: 4,
                name: "أ. سارة أحمد",
                days: ["الثلاثاء", "الخميس"]
            }
        ]
    },
    {
        id: 3,
        name: "تحليل وتصميم النظم",
        lecturers: [
            {
                id: 5,
                name: "أ. خالد محمود",
                days: ["الاثنين", "الخميس"]
            }
        ]
    }
];


/* =====================================
   2. إعدادات أوقات الدوام والاستراحة
===================================== */

const workSettings = {
    start: "08:00",
    end: "15:00",
    breakStart: "11:00",
    breakEnd: "12:00",
    duration: 20
};


/* =====================================
   3. عناصر HTML
===================================== */

const startBooking = document.getElementById("startBooking");

const bookingSection = document.getElementById("bookingSection");

const selectionStage = document.getElementById("selectionStage");
const slotsStage = document.getElementById("slotsStage");
const studentStage = document.getElementById("studentStage");

const nextToSlots = document.getElementById("nextToSlots");
const backToSelection = document.getElementById("backToSelection");
const backToSlots = document.getElementById("backToSlots");

const courseSelect = document.getElementById("courseSelect");
const lecturerSelect = document.getElementById("lecturerSelect");
const daySelect = document.getElementById("daySelect");

const timeSlots = document.getElementById("timeSlots");

const studentForm = document.getElementById("studentForm");

const studentName = document.getElementById("studentName");
const studentId = document.getElementById("studentId");
const studentEmail = document.getElementById("studentEmail");
const projectTitle = document.getElementById("projectTitle");

const message = document.getElementById("message");


/* =====================================
   4. إعدادات التحقق والتخزين
===================================== */

const STORAGE_KEY = "appointmentBookings";

studentForm.noValidate = true;

let bookings = [];
let selectedSlot = null;


/* =====================================
   5. قراءة الحجوزات من localStorage
===================================== */

function loadBookings() {

    try {

        const savedBookings = localStorage.getItem(STORAGE_KEY);

        bookings = savedBookings
            ? JSON.parse(savedBookings)
            : [];

        if (!Array.isArray(bookings)) {
            bookings = [];
        }

    } catch (error) {

        bookings = [];

        console.error("حدث خطأ أثناء قراءة الحجوزات:", error);

    }

}


/* =====================================
   6. حفظ الحجوزات
===================================== */

function saveBookings() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(bookings)
        );

        return true;

    } catch (error) {

        console.error("حدث خطأ أثناء حفظ الحجز:", error);

        showMessage(
            "تعذر حفظ الحجز. يرجى المحاولة مرة أخرى.",
            "error"
        );

        return false;

    }

}


/* =====================================
   7. تحميل المساقات
===================================== */

function loadCourses() {

    courseSelect.innerHTML =
        '<option value="">اختاري المساق</option>';

    courses.forEach(course => {

        const option = document.createElement("option");

        option.value = course.id;
        option.textContent = course.name;

        courseSelect.appendChild(option);

    });

}


/* =====================================
   8. تحميل المحاضرين
===================================== */

function loadLecturers(courseId) {

    lecturerSelect.innerHTML =
        '<option value="">اختاري المحاضر</option>';

    daySelect.innerHTML =
        '<option value="">اختاري اليوم</option>';

    lecturerSelect.disabled = true;
    daySelect.disabled = true;

    const selectedCourse = courses.find(
        course => course.id === Number(courseId)
    );

    if (!selectedCourse) {
        return;
    }

    selectedCourse.lecturers.forEach(lecturer => {

        const option = document.createElement("option");

        option.value = lecturer.id;
        option.textContent = lecturer.name;

        lecturerSelect.appendChild(option);

    });

    lecturerSelect.disabled = false;

}


/* =====================================
   9. تحميل الأيام المتاحة
===================================== */

function loadDays(lecturerId) {

    daySelect.innerHTML =
        '<option value="">اختاري اليوم</option>';

    daySelect.disabled = true;

    const selectedLecturer = findLecturer(lecturerId);

    if (!selectedLecturer) {
        return;
    }

    selectedLecturer.days.forEach(day => {

        const option = document.createElement("option");

        option.value = day;
        option.textContent = day;

        daySelect.appendChild(option);

    });

    daySelect.disabled = false;

}


/* =====================================
   10. البحث عن المحاضر
===================================== */

function findLecturer(lecturerId) {

    for (const course of courses) {

        const lecturer = course.lecturers.find(
            item => item.id === Number(lecturerId)
        );

        if (lecturer) {
            return lecturer;
        }

    }

    return null;

}


/* =====================================
   11. تحويل الوقت إلى دقائق
===================================== */

function timeToMinutes(time) {

    const parts = time.split(":");

    return Number(parts[0]) * 60 + Number(parts[1]);

}


/* =====================================
   12. تحويل الدقائق إلى وقت
===================================== */

function minutesToTime(minutes) {

    const hours = Math.floor(minutes / 60);

    const remainingMinutes = minutes % 60;

    return (
        String(hours).padStart(2, "0") +
        ":" +
        String(remainingMinutes).padStart(2, "0")
    );

}


/* =====================================
   13. إنشاء الفترات الزمنية
===================================== */

function generateTimeSlots() {

    const slots = [];

    const start = timeToMinutes(workSettings.start);
    const end = timeToMinutes(workSettings.end);

    const breakStart = timeToMinutes(
        workSettings.breakStart
    );

    const breakEnd = timeToMinutes(
        workSettings.breakEnd
    );

    for (
        let time = start;
        time + workSettings.duration <= end;
        time += workSettings.duration
    ) {

        const slotEnd = time + workSettings.duration;

        // تجاوز فترة الاستراحة

        if (time < breakEnd && slotEnd > breakStart) {
            continue;
        }

        slots.push({
            start: minutesToTime(time),
            end: minutesToTime(slotEnd)
        });

    }

    return slots;

}


/* =====================================
   14. التحقق من أن الموعد محجوز
===================================== */

function isBooked(lecturerId, day, start) {

    return bookings.some(booking =>

        Number(booking.lecturerId) === Number(lecturerId) &&
        booking.day === day &&
        booking.start === start

    );

}


/* =====================================
   15. عرض الفترات الزمنية
===================================== */

function renderTimeSlots() {

    timeSlots.innerHTML = "";

    const lecturerId = lecturerSelect.value;
    const day = daySelect.value;

    if (!lecturerId || !day) {
        return;
    }

    const slots = generateTimeSlots();

    slots.forEach(slot => {

        const slotElement = document.createElement("button");

        slotElement.type = "button";

        slotElement.className = "time-slot";

        slotElement.textContent = slot.start;

        const booked = isBooked(
            lecturerId,
            day,
            slot.start
        );

        if (booked) {

            slotElement.classList.add("booked");

            slotElement.disabled = true;

            slotElement.textContent += " - محجوز";

        } else {

            slotElement.addEventListener("click", () => {

                selectTimeSlot(slot, slotElement);

            });

        }

        timeSlots.appendChild(slotElement);

    });

}


/* =====================================
   16. اختيار الفترة الزمنية
===================================== */

function selectTimeSlot(slot, element) {

    selectedSlot = slot;

    document.querySelectorAll(".time-slot").forEach(item => {

        item.classList.remove("selected");

    });

    element.classList.add("selected");

    clearErrors();

    showMessage("", "");

    showStage("student");

}


/* =====================================
   17. التنقل بين المراحل
===================================== */

function showStage(stage) {

    selectionStage.hidden = stage !== "selection";

    slotsStage.hidden = stage !== "slots";

    studentStage.hidden = stage !== "student";

    if (stage === "slots") {

        renderTimeSlots();

    }

}


/* =====================================
   18. الانتقال إلى المواعيد
===================================== */

nextToSlots.addEventListener("click", function () {

    if (!courseSelect.value) {

        showMessage("يرجى اختيار المساق أولاً.", "error");

        return;

    }

    if (!lecturerSelect.value) {

        showMessage("يرجى اختيار المحاضر أولاً.", "error");

        return;

    }

    if (!daySelect.value) {

        showMessage("يرجى اختيار يوم المناقشة أولاً.", "error");

        return;

    }

    selectedSlot = null;

    showMessage("", "");

    showStage("slots");

});


/* =====================================
   19. الرجوع إلى اختيار المساق
===================================== */

backToSelection.addEventListener("click", function () {

    selectedSlot = null;

    showMessage("", "");

    showStage("selection");

});


/* =====================================
   20. الرجوع إلى اختيار الموعد
===================================== */

backToSlots.addEventListener("click", function () {

    clearErrors();

    showMessage("", "");

    showStage("slots");

});


/* =====================================
   21. رسائل أخطاء الحقول
===================================== */

function showFieldError(input, errorId, text) {

    const errorElement = document.getElementById(errorId);

    errorElement.textContent = text;

    input.classList.add("invalid");

}


function clearFieldError(input, errorId) {

    const errorElement = document.getElementById(errorId);

    errorElement.textContent = "";

    input.classList.remove("invalid");

}


function clearErrors() {

    clearFieldError(studentName, "studentNameError");

    clearFieldError(studentId, "studentIdError");

    clearFieldError(studentEmail, "studentEmailError");

    clearFieldError(projectTitle, "projectTitleError");

}


/* =====================================
   22. التحقق من بيانات الطالب
===================================== */

function validateStudent() {

    clearErrors();

    let valid = true;

    const name = studentName.value.trim();

    const universityId = studentId.value.trim();

    const email = studentEmail.value.trim();

    const title = projectTitle.value.trim();


    // التحقق من الاسم

    const namePattern =
        /^[\p{L}]+(?:[ \t]+[\p{L}]+)*$/u;

    if (
        name.length < 3 ||
        name.length > 100 ||
        !namePattern.test(name)
    ) {

        showFieldError(
            studentName,
            "studentNameError",
            "الاسم مطلوب من ثلاثة إلى مئة حرف، يقبل الحروف والمسافات فقط."
        );

        valid = false;

    }


    // التحقق من الرقم الجامعي

    if (!/^[0-9]{8}$/.test(universityId)) {

        showFieldError(
            studentId,
            "studentIdError",
            "الرقم الجامعي يجب أن يتكون من ثمان أرقام فقط."
        );

        valid = false;

    }


    // التحقق من البريد الإلكتروني

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
        email.length > 100 ||
        !emailPattern.test(email)
    ) {

        showFieldError(
            studentEmail,
            "studentEmailError",
            "يرجى إدخال بريد إلكتروني صحيح لا يتجاوز مئة حرف."
        );

        valid = false;

    }


    // التحقق من عنوان المشروع

    if (
        title.length < 5 ||
        title.length > 100
    ) {

        showFieldError(
            projectTitle,
            "projectTitleError",
            "عنوان المشروع مطلوب ويجب أن يكون من خمسة إلى مئة حرف."
        );

        valid = false;

    }

    return valid;

}


/* =====================================
   23. إزالة الخطأ عند تعديل الحقل
===================================== */

studentName.addEventListener("input", function () {

    clearFieldError(studentName, "studentNameError");

});

studentId.addEventListener("input", function () {

    clearFieldError(studentId, "studentIdError");

});

studentEmail.addEventListener("input", function () {

    clearFieldError(studentEmail, "studentEmailError");

});

projectTitle.addEventListener("input", function () {

    clearFieldError(projectTitle, "projectTitleError");

});


/* =====================================
   24. عرض رسائل النظام
===================================== */

function showMessage(text, type) {

    message.textContent = text;

    message.className = type || "";

}


/* =====================================
   25. تأكيد الحجز
===================================== */

studentForm.addEventListener("submit", function (event) {

    event.preventDefault();

    showMessage("", "");

    // التأكد من اختيار موعد

    if (!selectedSlot) {

        showMessage(
            "يرجى اختيار موعد متاح قبل تأكيد الحجز.",
            "error"
        );

        showStage("slots");

        return;

    }


    // التحقق من بيانات الطالب

    if (!validateStudent()) {

        showMessage(
            "يرجى تصحيح البيانات الموضحة قبل تأكيد الحجز.",
            "error"
        );

        return;

    }


    const lecturerId = Number(lecturerSelect.value);

    const day = daySelect.value;

    const lecturer = findLecturer(lecturerId);


    if (!lecturer || !courseSelect.value || !day) {

        showMessage(
            "يرجى التأكد من اختيار المساق والمحاضر واليوم.",
            "error"
        );

        showStage("selection");

        return;

    }


    // التأكد من أن الموعد ما زال متاحاً

    if (
        isBooked(
            lecturerId,
            day,
            selectedSlot.start
        )
    ) {

        showMessage(
            "عذراً، هذا الموعد محجوز بالفعل. اختاري موعداً آخر.",
            "error"
        );

        selectedSlot = null;

        showStage("slots");

        return;

    }


    // إنشاء بيانات الحجز

    const booking = {

        id: Date.now(),

        courseId: Number(courseSelect.value),

        courseName: courses.find(
            course => course.id === Number(courseSelect.value)
        ).name,

        lecturerId: lecturerId,

        lecturerName: lecturer.name,

        day: day,

        start: selectedSlot.start,

        end: selectedSlot.end,

        studentName: studentName.value.trim(),

        studentId: studentId.value.trim(),

        studentEmail: studentEmail.value.trim(),

        projectTitle: projectTitle.value.trim()

    };


    // إضافة الحجز

    bookings.push(booking);


    // حفظ الحجز

    if (!saveBookings()) {

        bookings.pop();

        return;

    }


    // عرض رسالة النجاح

    showMessage(
        "تم الحجز بنجاح! نتمنى لك التوفيق في مناقشة مشروعك.",
        "success"
    );


    // إعادة ضبط النموذج

    studentForm.reset();

    clearErrors();

    selectedSlot = null;


    // العودة إلى عرض المواعيد

    showStage("slots");

});


/* =====================================
   26. تغيير المساق
===================================== */

courseSelect.addEventListener("change", function () {

    loadLecturers(courseSelect.value);

    selectedSlot = null;

    timeSlots.innerHTML = "";

    showMessage("", "");

});


/* =====================================
   27. تغيير المحاضر
===================================== */

lecturerSelect.addEventListener("change", function () {

    loadDays(lecturerSelect.value);

    selectedSlot = null;

    timeSlots.innerHTML = "";

    showMessage("", "");

});


/* =====================================
   28. تغيير اليوم
===================================== */

daySelect.addEventListener("change", function () {

    selectedSlot = null;

    timeSlots.innerHTML = "";

    showMessage("", "");

});


/* =====================================
   29. زر بدء الحجز
===================================== */

startBooking.addEventListener("click", function () {

    bookingSection.hidden = false;

    showStage("selection");

    bookingSection.scrollIntoView({
        behavior: "smooth"
    });

});


/* =====================================
   30. تشغيل النظام
===================================== */

bookingSection.hidden = true;

showStage("selection");

loadBookings();

loadCourses();