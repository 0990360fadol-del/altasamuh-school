export const ACADEMIC_CATALOG = {
    primary: {
        label: "المرحلة الابتدائية",
        theme: "primary",
        grades: [
            {
                id: "p1",
                name: "الصف الأول الابتدائي",
                subjects: [
                    { id: "islamic", name: "التربية الإسلامية", max: 30 },
                    { id: "arabic", name: "اللغة العربية", max: 30 },
                    { id: "math", name: "الرياضيات", max: 30 },
                    { id: "science", name: "العلوم", max: 20 },
                    { id: "english", name: "اللغة الإنجليزية", max: 20 }
                ]
            },
            {
                id: "p6",
                name: "الصف السادس الابتدائي",
                subjects: [
                    { id: "islamic", name: "التربية الإسلامية", max: 40 },
                    { id: "arabic", name: "اللغة العربية", max: 40 },
                    { id: "english", name: "اللغة الإنجليزية", max: 40 },
                    { id: "math", name: "الرياضيات", max: 40 },
                    { id: "science", name: "العلوم", max: 30 },
                    { id: "tech", name: "التكنولوجيا", max: 30 },
                    { id: "history", name: "التاريخ", max: 30 },
                    { id: "geography", name: "الجغرافيا", max: 30 }
                ]
            }
        ]
    },
    middle: {
        label: "المرحلة المتوسطة",
        theme: "middle",
        grades: [
            {
                id: "m1",
                name: "الصف الأول المتوسط",
                subjects: [
                    { id: "islamic", name: "التربية الإسلامية", max: 40 },
                    { id: "arabic", name: "اللغة العربية", max: 40 },
                    { id: "english", name: "اللغة الإنجليزية", max: 40 },
                    { id: "math", name: "الرياضيات", max: 40 },
                    { id: "science", name: "العلوم", max: 30 },
                    { id: "history", name: "التاريخ", max: 30 },
                    { id: "geography", name: "الجغرافيا", max: 30 },
                    { id: "tech", name: "التكنولوجيا", max: 30 }
                ]
            },
            {
                id: "m3",
                name: "الصف الثالث المتوسط",
                subjects: [
                    { id: "islamic", name: "التربية الإسلامية", max: 30 },
                    { id: "arabic", name: "اللغة العربية", max: 40 },
                    { id: "english", name: "اللغة الإنجليزية", max: 40 },
                    { id: "math", name: "الرياضيات", max: 40 },
                    { id: "science", name: "العلوم", max: 30 },
                    { id: "history", name: "التاريخ", max: 30 },
                    { id: "geography", name: "الجغرافيا", max: 30 },
                    { id: "tech", name: "التكنولوجيا", max: 20 },
                    { id: "technique", name: "التربية التقنية", max: 20 }
                ]
            }
        ]
    }
};

export function getGradeRating(percentage) {
    if (percentage >= 90) return { label: "ممتاز", passed: true };
    if (percentage >= 80) return { label: "جيد جداً", passed: true };
    if (percentage >= 70) return { label: "جيد", passed: true };
    if (percentage >= 50) return { label: "مقبول", passed: true };
    return { label: "ضعيف", passed: false };
}

/**
 * يحسب المجموع والنسبة والتقدير والترتيب التنافسي (مع مشاركة الترتيب عند التعادل)
 */
export function computeRankedResults(students, subjects, passPercent = 50) {
    const totalMax = subjects.reduce((sum, s) => sum + Number(s.max || 0), 0);

    const enriched = students.map((st, idx) => {
        let total = 0;
        let hasInvalid = false;
        const subjectScores = {};

        for (const sub of subjects) {
            const raw = st.scores?.[sub.id];
            if (raw === "" || raw === null || raw === undefined || Number.isNaN(Number(raw))) {
                subjectScores[sub.id] = null;
                continue;
            }
            const val = Number(raw);
            if (val < 0 || val > Number(sub.max)) {
                hasInvalid = true;
            }
            subjectScores[sub.id] = val;
            total += val;
        }

        const percentage = totalMax > 0 ? Number(((total / totalMax) * 100).toFixed(2)) : 0;
        const rating = getGradeRating(percentage);
        const passed = !hasInvalid && percentage >= passPercent;

        return {
            ...st,
            _index: idx,
            scores: subjectScores,
            total: Number(total.toFixed(2)),
            totalMax,
            percentage,
            rating: hasInvalid ? "مراجعة درجة" : rating.label,
            passed,
            hasInvalid,
            rank: 0
        };
    });

    enriched.sort((a, b) => {
        if (b.total !== a.total) return b.total - a.total;
        return a.name.localeCompare(b.name, "ar");
    });

    let currentRank = 1;
    for (let i = 0; i < enriched.length; i++) {
        if (i > 0 && enriched[i].total < enriched[i - 1].total) {
            currentRank = i + 1;
        }
        enriched[i].rank = currentRank;
    }

    return enriched;
}
