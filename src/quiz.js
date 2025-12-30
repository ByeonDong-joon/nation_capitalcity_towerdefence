export class QuizSystem {
    constructor(game) {
        this.game = game;

        // World Capitals data (Tier 1 & 2 only - for elementary students)
        this.capitalData = [
            // === 아시아 (Tier 1) ===
            { tier: 1, country: "대한민국", capital: "서울", continent: "아시아" },
            { tier: 1, country: "일본", capital: "도쿄", continent: "아시아" },
            { tier: 1, country: "중국", capital: "베이징", continent: "아시아" },
            { tier: 1, country: "대만", capital: "타이베이", continent: "아시아" },
            { tier: 1, country: "베트남", capital: "하노이", continent: "아시아" },
            { tier: 1, country: "태국", capital: "방콕", continent: "아시아" },
            { tier: 1, country: "필리핀", capital: "마닐라", continent: "아시아" },
            { tier: 1, country: "인도", capital: "뉴델리", continent: "아시아" },

            // === 아시아 (Tier 2) ===
            { tier: 2, country: "싱가포르", capital: "싱가포르", continent: "아시아" },
            { tier: 2, country: "인도네시아", capital: "자카르타", continent: "아시아" },
            { tier: 2, country: "말레이시아", capital: "쿠알라룸푸르", continent: "아시아" },
            { tier: 2, country: "몽골", capital: "울란바토르", continent: "아시아" },
            { tier: 2, country: "사우디아라비아", capital: "리야드", continent: "아시아" },
            { tier: 2, country: "북한", capital: "평양", continent: "아시아" },
            { tier: 2, country: "아랍에미리트", capital: "아부다비", continent: "아시아" },
            { tier: 2, country: "이란", capital: "테헤란", continent: "아시아" },

            // === 유럽 (Tier 1) ===
            { tier: 1, country: "영국", capital: "런던", continent: "유럽" },
            { tier: 1, country: "프랑스", capital: "파리", continent: "유럽" },
            { tier: 1, country: "독일", capital: "베를린", continent: "유럽" },
            { tier: 1, country: "이탈리아", capital: "로마", continent: "유럽" },
            { tier: 1, country: "스페인", capital: "마드리드", continent: "유럽" },
            { tier: 1, country: "스위스", capital: "베른", continent: "유럽" },
            { tier: 1, country: "러시아", capital: "모스크바", continent: "유럽" },
            { tier: 1, country: "네덜란드", capital: "암스테르담", continent: "유럽" },
            { tier: 1, country: "튀르키예", capital: "앙카라", continent: "유럽" },

            // === 유럽 (Tier 2) ===
            { tier: 2, country: "포르투갈", capital: "리스본", continent: "유럽" },
            { tier: 2, country: "벨기에", capital: "브뤼셀", continent: "유럽" },
            { tier: 2, country: "오스트리아", capital: "빈", continent: "유럽" },
            { tier: 2, country: "스웨덴", capital: "스톡홀름", continent: "유럽" },
            { tier: 2, country: "노르웨이", capital: "오슬로", continent: "유럽" },
            { tier: 2, country: "덴마크", capital: "코펜하겐", continent: "유럽" },
            { tier: 2, country: "핀란드", capital: "헬싱키", continent: "유럽" },
            { tier: 2, country: "폴란드", capital: "바르샤바", continent: "유럽" },
            { tier: 2, country: "우크라이나", capital: "키이우", continent: "유럽" },
            { tier: 2, country: "그리스", capital: "아테네", continent: "유럽" },
            { tier: 2, country: "헝가리", capital: "부다페스트", continent: "유럽" },
            { tier: 2, country: "체코", capital: "프라하", continent: "유럽" },

            // === 아메리카 (Tier 1) ===
            { tier: 1, country: "미국", capital: "워싱턴 D.C.", continent: "아메리카" },
            { tier: 1, country: "캐나다", capital: "오타와", continent: "아메리카" },
            { tier: 1, country: "브라질", capital: "브라질리아", continent: "아메리카" },
            { tier: 1, country: "아르헨티나", capital: "부에노스아이레스", continent: "아메리카" },
            { tier: 1, country: "멕시코", capital: "멕시코시티", continent: "아메리카" },

            // === 아메리카 (Tier 2) ===
            { tier: 2, country: "칠레", capital: "산티아고", continent: "아메리카" },
            { tier: 2, country: "콜롬비아", capital: "보고타", continent: "아메리카" },
            { tier: 2, country: "쿠바", capital: "아바나", continent: "아메리카" },

            // === 아프리카 (Tier 1) ===
            { tier: 1, country: "이집트", capital: "카이로", continent: "아프리카" },

            // === 아프리카 (Tier 2) ===
            { tier: 2, country: "남아프리카 공화국", capital: "프리토리아", continent: "아프리카" },
            { tier: 2, country: "케냐", capital: "나이로비", continent: "아프리카" },
            { tier: 2, country: "나이지리아", capital: "아부자", continent: "아프리카" },
            { tier: 2, country: "모로코", capital: "라바트", continent: "아프리카" },

            // === 오세아니아 (Tier 1) ===
            { tier: 1, country: "호주", capital: "캔버라", continent: "오세아니아" },

            // === 오세아니아 (Tier 2) ===
            { tier: 2, country: "뉴질랜드", capital: "웰링턴", continent: "오세아니아" }
        ];
    }

    startQuiz() {
        // Get DOM elements when quiz starts (DOM is ready now)
        this.questionEl = document.getElementById('quiz-question');
        this.optionsEl = document.getElementById('quiz-options');
        this.generateQuestion();
    }

    generateQuestion() {
        const randomIndex = Math.floor(Math.random() * this.capitalData.length);
        const data = this.capitalData[randomIndex];

        // 50% chance for each question type
        const isCountryToCapital = Math.random() < 0.5;

        if (isCountryToCapital) {
            // Question type 1: "이 나라의 수도는?" (Country → Capital)
            this.questionEl.innerHTML = `<strong>${data.country}</strong>의 수도는?`;
            const options = this.generateCapitalOptions(data.capital, data.continent);
            this.renderMultipleChoiceOptions(options, data.capital);
        } else {
            // Question type 2: "이 곳을 수도로 하는 나라는?" (Capital → Country)
            this.questionEl.innerHTML = `<strong>${data.capital}</strong>을(를) 수도로 하는 나라는?`;
            const options = this.generateCountryOptions(data.country, data.continent);
            this.renderMultipleChoiceOptions(options, data.country);
        }
    }

    generateCapitalOptions(correctCapital, continent) {
        const options = [correctCapital];

        // Get other capitals from the same continent
        const sameContinent = this.capitalData.filter(d =>
            d.continent === continent && d.capital !== correctCapital
        );

        // Add up to 3 wrong options from same continent
        let attempts = 0;
        while (options.length < 4 && sameContinent.length > 0 && attempts < 100) {
            const randomIndex = Math.floor(Math.random() * sameContinent.length);
            const wrongAnswer = sameContinent[randomIndex].capital;

            if (!options.includes(wrongAnswer)) {
                options.push(wrongAnswer);
            }
            sameContinent.splice(randomIndex, 1);  // Remove to avoid duplicates
            attempts++;
        }

        // If not enough options from same continent, add from other continents
        if (options.length < 4) {
            const others = this.capitalData.filter(d => d.capital !== correctCapital && !options.includes(d.capital));
            while (options.length < 4 && others.length > 0) {
                const randomIndex = Math.floor(Math.random() * others.length);
                const wrongAnswer = others[randomIndex].capital;

                if (!options.includes(wrongAnswer)) {
                    options.push(wrongAnswer);
                }
                others.splice(randomIndex, 1);
            }
        }

        // Fallback: ensure we always have 4 options
        while (options.length < 4) {
            options.push(`옵션 ${options.length + 1}`);
        }

        return this.shuffleArray(options);
    }

    generateCountryOptions(correctCountry, continent) {
        const options = [correctCountry];

        // Get other countries from the same continent  
        const sameContinent = this.capitalData.filter(d =>
            d.continent === continent && d.country !== correctCountry
        );

        // Add up to 3 wrong options from same continent
        let attempts = 0;
        while (options.length < 4 && sameContinent.length > 0 && attempts < 100) {
            const randomIndex = Math.floor(Math.random() * sameContinent.length);
            const wrongAnswer = sameContinent[randomIndex].country;

            if (!options.includes(wrongAnswer)) {
                options.push(wrongAnswer);
            }
            sameContinent.splice(randomIndex, 1);  // Remove to avoid duplicates
            attempts++;
        }

        // If not enough options from same continent, add from other continents
        if (options.length < 4) {
            const others = this.capitalData.filter(d => d.country !== correctCountry && !options.includes(d.country));
            while (options.length < 4 && others.length > 0) {
                const randomIndex = Math.floor(Math.random() * others.length);
                const wrongAnswer = others[randomIndex].country;

                if (!options.includes(wrongAnswer)) {
                    options.push(wrongAnswer);
                }
                others.splice(randomIndex, 1);
            }
        }

        // Fallback: ensure we always have 4 options
        while (options.length < 4) {
            options.push(`국가 ${options.length + 1}`);
        }

        return this.shuffleArray(options);
    }

    shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }

    renderMultipleChoiceOptions(options, correctAnswer) {
        this.optionsEl.innerHTML = '';
        options.forEach((opt) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-option';
            btn.innerText = opt;

            const isCorrect = opt === correctAnswer;
            btn.onclick = () => this.checkAnswer(isCorrect);
            this.optionsEl.appendChild(btn);
        });
    }

    checkAnswer(isCorrect) {
        if (isCorrect) {
            this.game.money += 10;
            this.game.updateHUD();
        } else {
            this.game.lives -= 1;
            this.game.updateHUD();
            if (this.game.lives <= 0) {
                this.game.gameOver();
            }
        }
        this.generateQuestion();
    }
}
