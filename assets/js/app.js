/* =========================================================
   단풍봇 공식 홈페이지 설정 & 인터랙션
   봇 초대 링크나 Koreanbots 주소를 변경할 때는
   아래 SITE_CONFIG의 빈 문자열("")만 채워 넣으시면 됩니다.
   ========================================================= */

window.SITE_CONFIG = {
  botName: "단풍봇",
  operatorName: "이상 (_i_sang)",
  supportServerUrl: "https://discord.gg/kFcyNQNSje",
  botInviteUrl: "https://discord.com/oauth2/authorize?client_id=1585676651394760877&permissions=1376808987766&integration_type=0&scope=bot+applications.commands",
  koreanbotsUrl: "",
};

(function () {
  const cfg = window.SITE_CONFIG;

  let toastEl = null;
  let toastTimer = null;

  function showToast(title, body, showSupport) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    const linkHtml = showSupport
      ? `<div><a class="toast-link" href="${cfg.supportServerUrl}" target="_blank" rel="noopener noreferrer">서포트 서버에서 배포 공지 보기 →</a></div>`
      : "";
    toastEl.innerHTML = `<div class="toast-title">${title}</div><div>${body}</div>${linkHtml}`;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3800);
  }

  function bindLinks() {
    document.querySelectorAll('[data-link="support"]').forEach((el) => {
      el.setAttribute("href", cfg.supportServerUrl);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    });

    document.querySelectorAll('[data-link="invite"]').forEach((el) => {
      if (cfg.botInviteUrl) {
        el.setAttribute("href", cfg.botInviteUrl);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
        const tag = el.querySelector(".btn-tag");
        if (tag) tag.remove();
      } else {
        el.setAttribute("href", "#invite-pending");
        el.addEventListener("click", (e) => {
          e.preventDefault();
          showToast(
            "새 봇 계정 배포 준비 중",
            "재출시 준비가 끝나는 대로 서포트 서버 공지와 이곳에 초대 링크를 올릴 예정입니다.",
            true
          );
        });
      }
    });

    document.querySelectorAll('[data-link="koreanbots"]').forEach((el) => {
      if (cfg.koreanbotsUrl) {
        el.setAttribute("href", cfg.koreanbotsUrl);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      } else {
        el.setAttribute("href", "#koreanbots-pending");
        el.addEventListener("click", (e) => {
          e.preventDefault();
          showToast(
            "Koreanbots 등록 준비 중",
            "새 단풍봇 정식 배포 후 Koreanbots 페이지가 연결될 예정입니다.",
            true
          );
        });
      }
    });
  }

  function bindMobileNav() {
    const btn = document.getElementById("mobileMenuBtn");
    const drawer = document.getElementById("mobileDrawer");
    if (!btn || !drawer) return;
    btn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "✕" : "☰";
    });
    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        drawer.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        btn.textContent = "☰";
      });
    });
  }

  function bindDiscordPreview() {
    const chBtns = document.querySelectorAll(".dc-ch-btn");
    const panes = document.querySelectorAll(".dc-pane");
    const topName = document.getElementById("dcTopName");
    const topTopic = document.getElementById("dcTopTopic");

    chBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-channel");
        chBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        panes.forEach((p) => p.classList.toggle("active", p.id === `pane-${key}`));
        if (topName) topName.textContent = btn.getAttribute("data-title") || "";
        if (topTopic) topTopic.textContent = btn.getAttribute("data-topic") || "";
      });
    });

    // 1) 시세판 예측전 2단계 인터랙티브 데모
    const predJoinBtn = document.getElementById("demoPredJoin");
    const predStatsBtn = document.getElementById("demoPredStats");
    const predOut = document.getElementById("demoPredOut");

    function renderPredStep1() {
      if (!predOut) return;
      predOut.hidden = false;
      predOut.innerHTML = `
        <div><strong>🎲 다음 턴 평균 예측전 — 방향 선택</strong></div>
        <div style="margin-top:4px;">다음 턴 활성 종목 평균 등락률이 오를지 내릴지 골라보세요.<br/>적중 <strong>1.85배</strong> · 무승부(±0.10% 이내) 원금 환불 · 오늘 남은 참여 <code>17/20회</code></div>
        <div class="dc-btn-row" style="margin-top:8px;">
          <button type="button" class="dc-btn danger" data-pred-dir="📈 평균 상승">📈 평균 상승</button>
          <button type="button" class="dc-btn primary" data-pred-dir="📉 평균 하락">📉 평균 하락</button>
          <button type="button" class="dc-btn secondary" data-pred-close="1">닫기</button>
        </div>
        <div class="dc-ephemeral-foot">나에게만 보임 · 미리보기 데모</div>
      `;
      predOut.querySelectorAll("[data-pred-dir]").forEach((b) => {
        b.addEventListener("click", () => renderPredStep2(b.getAttribute("data-pred-dir")));
      });
      const closeB = predOut.querySelector("[data-pred-close]");
      if (closeB) closeB.addEventListener("click", () => { predOut.hidden = true; });
    }

    function renderPredStep2(dirLabel) {
      if (!predOut) return;
      predOut.innerHTML = `
        <div><strong>🎲 다음 턴 평균 예측전 — 금액 선택 (${dirLabel})</strong></div>
        <div style="margin-top:4px;">금액 버튼을 누르면 즉시 선차감되어 베팅이 확정됩니다. (취소·변경 불가)</div>
        <div class="dc-btn-row" style="margin-top:8px;">
          <button type="button" class="dc-btn success" data-pred-amt="100">100G</button>
          <button type="button" class="dc-btn success" data-pred-amt="300">300G</button>
          <button type="button" class="dc-btn success" data-pred-amt="500">500G</button>
          <button type="button" class="dc-btn success" data-pred-amt="1000">1,000G</button>
          <button type="button" class="dc-btn secondary" data-pred-back="1">⬅️ 다시 선택</button>
        </div>
        <div class="dc-ephemeral-foot">나에게만 보임 · 미리보기 데모</div>
      `;
      predOut.querySelectorAll("[data-pred-amt]").forEach((b) => {
        b.addEventListener("click", () => {
          const amt = Number(b.getAttribute("data-pred-amt"));
          const win = Math.round(amt * 1.85);
          predOut.innerHTML = `
            <div><strong>✅ 다음 턴 평균 예측전 참여 완료!</strong></div>
            <div style="margin-top:4px;">선택: <strong>${dirLabel}</strong> · 베팅: <code>${amt.toLocaleString()}G</code><br/>적중 시 <code>${win.toLocaleString()}G</code> 지급 · 무승부(±0.10%) 시 원금 환불</div>
            <div class="dc-ephemeral-foot">나에게만 보임 · 결과 DM은 /주식 알림 설정과 연동됩니다</div>
          `;
        });
      });
      const backB = predOut.querySelector("[data-pred-back]");
      if (backB) backB.addEventListener("click", renderPredStep1);
    }

    if (predJoinBtn) predJoinBtn.addEventListener("click", renderPredStep1);
    if (predStatsBtn && predOut) {
      predStatsBtn.addEventListener("click", () => {
        predOut.hidden = false;
        predOut.innerHTML = `
          <div><strong>📊 이상님의 예측전 규칙 &amp; 기록</strong></div>
          <div style="margin-top:4px;">• 대상: 상폐·VI·재상장 직후를 제외한 활성 종목 평균 등락률<br/>• 적중 <strong>11회</strong> / 미적중 <strong>7회</strong> / 무승부 <strong>2회</strong> (현재 2연승 · 최고 4연승)<br/>• 오늘 남은 참여: <code>17/20회</code> (매일 09:00 KST 초기화)</div>
          <div class="dc-ephemeral-foot">나에게만 보임 · 미리보기 데모</div>
        `;
      });
    }

    // 2) 포트폴리오 Select + 4버튼 데모
    const pfSelect = document.getElementById("demoPfSelect");
    const pfOut = document.getElementById("demoPfOut");
    document.querySelectorAll("[data-pf-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!pfOut) return;
        const selected = pfSelect ? pfSelect.value : "단풍엔터테이먼트";
        const action = btn.getAttribute("data-pf-action");
        pfOut.hidden = false;
        if (action === "half") {
          pfOut.innerHTML = `<div><strong>주식 매도 완료</strong></div><div style="margin-top:4px;"><code>${selected}</code> 보유 수량의 50%를 현재가로 즉시 매도하고 실현 손익을 정산합니다.</div><div class="dc-ephemeral-foot">나에게만 보임 · 미리보기 데모</div>`;
        } else if (action === "all") {
          pfOut.innerHTML = `<div><strong>주식 매도 완료</strong></div><div style="margin-top:4px;"><code>${selected}</code> 전량을 현재가로 매도하고 포트폴리오 메시지를 바로 갱신합니다.</div><div class="dc-ephemeral-foot">나에게만 보임 · 미리보기 데모</div>`;
        } else if (action === "chart") {
          pfOut.innerHTML = `<div><strong>📈 ${selected} 시세 차트</strong></div><div style="margin-top:4px;">최근 30틱 차트 이미지에 <strong>내 평단가 점선</strong>과 저가 구간 <strong>10G 상폐 기준선</strong>, 최고·최저가, 관련 뉴스를 함께 띄워줍니다.</div><div class="dc-ephemeral-foot">나에게만 보임 · 미리보기 데모</div>`;
        } else {
          pfOut.innerHTML = `<div>🔄 현재 시세 기준으로 포트폴리오의 세후 예상 손익과 본전가를 다시 계산했습니다.</div><div class="dc-ephemeral-foot">나에게만 보임 · 미리보기 데모</div>`;
        }
      });
    });

    // 3) 낚시 챔질 1버튼 데모
    const hookBtn = document.getElementById("demoHookBtn");
    const fishEmbed = document.getElementById("demoFishEmbed");
    if (hookBtn && fishEmbed) {
      let hooked = false;
      hookBtn.addEventListener("click", () => {
        if (!hooked) {
          hooked = true;
          fishEmbed.className = "dc-embed c-green";
          fishEmbed.innerHTML = `
            <div class="dc-embed-title">🎣 이상님의 낚시 결과 — [特大] 참다랑어</div>
            <div class="dc-embed-desc">
              ⚡ <strong>챔질 성공!</strong> (보상 +15% · 크기 +5% 보너스 적용)<br/>
              길이: <strong>214.6cm</strong> · 획득: <strong>+1,480G</strong> · 경험치 <strong>+42 EXP</strong>
              <span class="dc-subtext">🔥 3연속 포획 콤보 · 신규 도감 등록 보너스 지급</span>
            </div>
            <div class="dc-embed-footer">낚시 환경: 일본 · 30분마다 9개국 중 2곳 핫타임 발생</div>
          `;
          hookBtn.textContent = "🔄 다시 입질 보기";
          hookBtn.className = "dc-btn secondary";
        } else {
          hooked = false;
          fishEmbed.className = "dc-embed c-orange";
          fishEmbed.innerHTML = `
            <div class="dc-embed-title">🌊 거센 입질이 왔습니다!!</div>
            <div class="dc-embed-desc">
              🐋 <strong>거대한 대어</strong>가 수면을 세차게 흔듭니다!!<br/><br/>
              ⏱️ <strong>5초 안에 아래 <code>[🎣 챔질!]</code> 버튼을 눌러 끌어올리세요!</strong>
              <span class="dc-subtext">타이밍 성공 시 보상 +15% · 크기 +5% 보너스!</span>
            </div>
            <div class="dc-embed-footer">💡 팁: 낚시환경에서 핫타임 국가를 확인해 보세요.</div>
          `;
          hookBtn.textContent = "🎣 챔질!";
          hookBtn.className = "dc-btn success";
        }
      });
    }

    // 4) 단풍이 v0.9.4 대시보드 버튼 데모 (돌보기·쓰다듬기·대화하기·전적/가방·새로고침 등)
    const petOut = document.getElementById("demoPetOut");
    document.querySelectorAll("[data-pet-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!petOut) return;
        const act = btn.getAttribute("data-pet-act");
        petOut.hidden = false;
        const map = {
          grow: `<div><strong>🌱 단풍이 돌보기 완료! (+24 EXP · 784/1120)</strong></div><div style="margin-top:4px;">💚 기분 <code>+8</code> (🤩 <strong>황홀</strong> <code>100/100</code>)<br/>❤️ 친밀도 <code>+2</code> (🧡 <strong>단짝</strong> · 누적 <code>242</code>)<br/>🍂 <strong>낙엽 줍줍!</strong> 반짝이는 골드 <strong>+85G</strong> 발견!</div>`,
          pet: `<div><strong>🫳 🛡️ 단풍이을(를) 다정하게 쓰다듬어 주었어요!</strong></div><div style="margin-top:4px;"><em>“단단한 철투구 위를 톡톡 두드리자 쑥스러운지 괜히 단풍 방패만 고쳐 잡아요.”</em><br/>💚 기분 <code>+4</code> (🤩 황홀 <code>96/100</code>) · ❤️ 친밀도 <code>+2</code> (5분 쿨타임)</div>`,
          talk: `<div><strong>💬 🛡️ 단풍이 (🔥 호전적인)</strong></div><div style="margin-top:4px;"><em>“방패도 대검도 빈틈없이 점검 끝났어요! 오늘 무한의 탑 기록 한 번 갈아치워 볼까요?”</em><br/>💚 기분 <code>+7</code> · ❤️ 친밀도 <code>+4</code> (15분 쿨타임)</div>`,
          explore: `<div><strong>🧭 탐험 · 무한의 탑 4탭 허브</strong></div><div style="margin-top:4px;">일반 탐험(일 5회) · 무한의 탑(방치 등반) · 영구 유물 4종 · 환생(친밀도·+강 유지)을 본인 전용 팝업에서 바로 진행합니다.</div>`,
          detail: `<div><strong>📊 🛡️ 단풍이 상세 전적 · 가방</strong></div><div style="margin-top:4px;">🏆 환생 <strong>1회</strong> · 최고 <strong>Lv.28</strong> · 최고 <strong>+11강</strong> · 탑 <strong>42층</strong><br/>⚔️ 대결 공식전: 18승 6패 (75.0%) · 점수 <code>1,240점</code> · 4연승<br/>🎒 가방: 🧪 영양제 <code>2개</code> · 🌱 비료 <code>1회</code> · 🍯 꿀떡 <code>2개</code> · 🎭 성격권 <code>1개</code><br/><span style="opacity:0.85;">※ 실제 팝업 하단에서 🍯 꿀떡 먹이기 · 🎭 성격 변경권 · 🔄 새로고침을 바로 누를 수 있어요!</span></div>`,
          enhance: `<div><strong>⚒️ 단풍이 장비 강화 (+11강 → +12강)</strong></div><div style="margin-top:4px;">골드를 사용해 최대 <code>+15강</code>까지 강화합니다. 강화 보호권 보유 시 실패 하락을 자동 방어합니다.</div>`,
          shop: `<div><strong>🛒 단풍이 상점 (소모품 9종)</strong></div><div style="margin-top:4px;">영양제·고급 비료·전투 물약·보호권·질풍·꿀떡·행운 거름·투지 부적·성격 변경권을 구매합니다.</div>`,
          rename: `<div><strong>✏️ 단풍이 이름 짓기 (최초 무료)</strong></div><div style="margin-top:4px;">실제 디스코드에서는 2~8자 이름을 입력하는 모달 창이 열립니다. 최초 1회 무료, 이후 변경 시 <code>150,000G</code>가 소모됩니다.</div>`,
          refresh: `<div><strong>🔄 대시보드 최신 상태 갱신 완료!</strong></div><div style="margin-top:4px;">탐험·강화·요리 먹이기 등으로 바뀐 레벨·게이지·진화 이미지를 명령어 재입력 없이 그 자리에서 바로 반영합니다.</div>`,
        };
        petOut.innerHTML = `${map[act] || ""}<div class="dc-ephemeral-foot">나에게만 보임 · v0.9.4 미리보기 데모</div>`;
      });
    });

    // 5) 블랙잭 4버튼 데모
    const bjOut = document.getElementById("demoBjOut");
    document.querySelectorAll("[data-bj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!bjOut) return;
        const act = btn.getAttribute("data-bj");
        bjOut.hidden = false;
        const map = {
          hit: "🃏 <strong>히트 (Hit):</strong> 카드를 1장 더 받습니다. 합계가 21을 넘으면 버스트(패배)로 즉시 종료됩니다.",
          stand: "✋ <strong>스탠드 (Stand):</strong> 현재 패(11)를 유지하고 마스터(딜러 S17 규칙)의 차례로 넘깁니다.",
          double: "🔥 <strong>더블다운 (2배):</strong> 첫 턴에만 가능하며 판돈 1,000G를 추가 차감하고 딱 1장만 더 받은 뒤 자동 스탠드합니다.",
          surrender: "🏳️ <strong>서렌더 (포기):</strong> 첫 턴에 패배를 인정하고 판돈의 절반(500G)을 돌려받습니다.",
        };
        bjOut.innerHTML = `<div>${map[act] || ""}</div><div class="dc-ephemeral-foot">미리보기 안내 · 실제 게임에서는 임베드가 실시간으로 수정됩니다</div>`;
      });
    });


    // 6) 상식 퀴즈 인터랙티브 데모
    const quizEmbedEl = document.getElementById("demoQuizEmbed");
    const quizChoicesEl = document.getElementById("demoQuizChoices");
    const quizHintBtn = document.getElementById("demoQuizHintBtn");
    const quizNextBtn = document.getElementById("demoQuizNextBtn");
    const quizOut = document.getElementById("demoQuizOut");

    if (quizEmbedEl && quizChoicesEl && quizHintBtn && quizNextBtn) {
      const demoQuizzes = [
        {
          cat: "🌍 지리 · 역사",
          diff: "🟡 보통 (기본 70G)",
          q: "지중해와 홍해를 연결해 유럽과 아시아 항로를 크게 단축한 운하는?",
          choices: ["파나마 운하", "수에즈 운하", "킬 운하", "코린토스 운하"],
          ans: 2,
          hint: "이집트에 있는 운하입니다.",
          exp: "1869년 개통된 수에즈 운하 덕분에 아프리카 희망봉을 돌아가지 않아도 됩니다.",
          reward: 100,
        },
        {
          cat: "🎬 문화 · 스포츠 · 경제",
          diff: "🟡 보통 (기본 70G)",
          q: "주식 시장에서 주가가 장기간 하락하는 약세장을 상징하는 동물은?",
          choices: ["황소", "곰", "독수리", "늑대"],
          ans: 2,
          hint: "앞발을 아래로 내려치는 모습에서 유래했습니다.",
          exp: "상승장은 뿔을 위로 치받는 황소(Bull), 하락장은 앞발을 내리치는 곰(Bear)에 비유합니다.",
          reward: 95,
        },
        {
          cat: "🔬 과학 · 자연",
          diff: "🟡 보통 (기본 70G)",
          q: "물(순수한 물)이 1기압에서 밀도가 가장 높아지는 온도는 약 몇 도인가요?",
          choices: ["0℃", "4℃", "25℃", "100℃"],
          ans: 2,
          hint: "덕분에 겨울철 호수가 바닥까지 얼지 않습니다.",
          exp: "물은 4℃에서 밀도가 최대이고 얼음이 되면 부피가 커져 물 위에 뜹니다.",
          reward: 95,
        },
      ];

      let qIdx = 0;
      let qHintShown = false;
      let qSolved = false;

      function renderDemoQuiz() {
        const item = demoQuizzes[qIdx];
        const choiceLines = item.choices.map((c, i) => `<strong>${i + 1}.</strong> ${c}`).join("<br/>");
        const hintHtml = qHintShown
          ? `<div style="margin-top:8px;">💡 <strong>힌트:</strong> ${item.hint} <em>(보상 -20%)</em></div>`
          : "";
        quizEmbedEl.className = "dc-embed c-blurple";
        quizEmbedEl.innerHTML = `
          <div class="dc-embed-title">❓ 상식 퀴즈 — ${item.cat}</div>
          <div class="dc-embed-desc">
            ${item.diff} + 스피드/연승 보너스 · ⏱️ 제한 <strong>25초</strong><br/><br/>
            <strong>Q. ${item.q}</strong><br/><br/>
            ${choiceLines}
            ${hintHtml}
            <span class="dc-subtext">아래 번호 버튼을 눌러 정답을 선택하세요! (1인 1회 기회)</span>
          </div>
        `;

        quizChoicesEl.innerHTML = item.choices
          .map(
            (_, i) =>
              `<button type="button" class="dc-btn primary" data-qchoice="${i + 1}"${qSolved ? " disabled" : ""}>${i + 1}번</button>`
          )
          .join("");

        quizChoicesEl.querySelectorAll("[data-qchoice]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (qSolved) return;
            const picked = Number(btn.getAttribute("data-qchoice"));
            if (picked === item.ans) {
              qSolved = true;
              const gold = qHintShown ? Math.round(item.reward * 0.8) : item.reward;
              quizHintBtn.disabled = true;
              quizChoicesEl.querySelectorAll("button").forEach((b) => (b.disabled = true));
              quizOut.hidden = false;
              quizOut.innerHTML = `
                <div><strong>🎉 정답! — ${picked}번 · ${item.choices[item.ans - 1]}</strong></div>
                <div style="margin-top:4px;">💰 획득 보상: <strong>+${gold}G</strong>${qHintShown ? " (힌트 -20% 적용)" : " (기본 + 스피드 보너스)"}<br/>📖 <strong>한 줄 해설:</strong> ${item.exp}</div>
                <div class="dc-ephemeral-foot">미리보기 데모 · 실제 봇에서는 775문항 · 5문제 골든벨도 즐길 수 있어요</div>
              `;
            } else {
              btn.disabled = true;
              quizOut.hidden = false;
              quizOut.innerHTML = `
                <div>❌ <strong>${picked}번</strong>은 오답입니다! 다시 골라보거나 힌트를 확인해 보세요.</div>
                <div class="dc-ephemeral-foot">나에게만 보임 · 미리보기 데모</div>
              `;
            }
          });
        });

        quizHintBtn.disabled = qHintShown || qSolved;
        quizHintBtn.textContent = qHintShown ? "힌트 공개됨" : "💡 힌트 보기 (-20%)";
      }

      quizHintBtn.addEventListener("click", () => {
        if (qHintShown || qSolved) return;
        qHintShown = true;
        renderDemoQuiz();
      });

      quizNextBtn.addEventListener("click", () => {
        qIdx = (qIdx + 1) % demoQuizzes.length;
        qHintShown = false;
        qSolved = false;
        if (quizOut) quizOut.hidden = true;
        renderDemoQuiz();
      });

      renderDemoQuiz();
    }

    // 7) 커스텀프로필 상세 보기 버튼 3종 (본인 전용 ephemeral 미리보기)
    const profOut = document.getElementById("demoProfileOut");
    const profTemplates = {
      pet: `
        <div><strong>🍁 [단풍엔터테이먼트 대주주] 이상님의 단풍이 · 결투 전적</strong></div>
        <div style="margin-top:6px;">
          <strong>🍁 단풍이</strong><br/>
          • 🛡️ 전사 단풍이 「<code>단풍이</code>」 · <strong>Lv.28</strong> (EXP <code>760</code>) · 강화: <strong>+11강</strong><br/>
          • 기분: <code>92/100</code> · 🧡 친밀도: <strong>단짝</strong>(<code>240</code>) · 탐험 완료: <code>19회</code>
        </div>
        <div style="margin-top:6px;">
          <strong>⚔️ 공식 결투 · 대결</strong><br/>
          • 일반 결투: <code>1,150점</code> · 12승 5패 (승률 <code>70.6%</code>) · 최고 <code>5연승</code><br/>
          • 단풍이 대결: <code>1,080점</code> · 8승 4패 (승률 <code>66.7%</code>) · 최고 <code>3연승</code>
        </div>
        <div class="dc-ephemeral-foot">나에게만 보임 · 더 자세한 기록: /단풍이 정보 · /단풍이 탐험 · /결투순위</div>
      `,
      fish: `
        <div><strong>🎣 [단풍엔터테이먼트 대주주] 이상님의 낚시 · 도감 기록</strong></div>
        <div style="margin-top:6px;">
          <strong>🎣 낚시 정보</strong><br/>
          • 레벨: <strong>Lv.14</strong> (XP <code>420</code>) · 장착: <code>카본 낚시대</code><br/>
          • 최대어 기록: <code>184.5cm</code> · 쓰레기 수거: <code>12회</code>
        </div>
        <div style="margin-top:6px;">
          <strong>📖 물고기 도감</strong><br/>
          • 일반 어종: <code>94/416종</code> · 희귀 어종: <code>2/9종</code> · 국가 완전정복: <code>1/9국</code>
        </div>
        <div class="dc-ephemeral-foot">나에게만 보임 · 더 자세한 기록: /물고기도감 · /낚시순위</div>
      `,
      mini: `
        <div><strong>🎮 [단풍엔터테이먼트 대주주] 이상님의 미니게임 전적</strong></div>
        <div style="margin-top:6px;">
          <strong>🍳 요리 · 도감</strong><br/>
          • 도감: <code>34/120종</code> · 총 요리: <code>48회</code> · S등급: <code>4회</code> · 태움: <code>3회</code>
        </div>
        <div style="margin-top:6px;">
          <strong>❓ 상식 퀴즈 · 골든벨</strong><br/>
          • 정답 <code>42회</code> / 오답 <code>9회</code> (정답률 <code>82.4%</code>) · 최고 <code>7연승</code> · 골든벨 우승: <code>3회</code>
        </div>
        <div style="margin-top:6px;">
          <strong>🧩 단어퍼즐 · 🚩 국가맞추기</strong><br/>
          • 단어퍼즐: 정답 <code>28</code> / 오답 <code>6</code> (<code>82.4%</code>) · 국가맞추기: 정답 <code>19</code> / 오답 <code>5</code> (<code>79.2%</code>)
        </div>
        <div class="dc-ephemeral-foot">나에게만 보임 · 더 자세한 기록: /요리도감 · /퀴즈 순위 · /단어퍼즐순위 · /도박전적</div>
      `,
    };

    document.querySelectorAll("[data-prof-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!profOut) return;
        const key = btn.getAttribute("data-prof-tab");
        profOut.hidden = false;
        profOut.innerHTML = profTemplates[key] || "";
      });
    });

    // 실시간 느낌 타임스탬프 (시:분:초)
    function tickClock() {
      const now = new Date();
      const next = new Date(now.getTime() + 60000);
      const fmt = (d) =>
        `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
      const elNow = document.getElementById("demoNowTs");
      const elNext = document.getElementById("demoNextTs");
      if (elNow) elNow.textContent = fmt(now);
      if (elNext) elNext.textContent = fmt(next);
    }
    tickClock();
    setInterval(tickClock, 15000);
  }

  function escapeHtml(str) {
    return (str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function formatInline(str) {
    return escapeHtml(str)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function initCommands() {
    const tabsWrap = document.getElementById("cmdTabs");
    const listWrap = document.getElementById("cmdList");
    const searchEl = document.getElementById("cmdSearch");
    const countEl = document.getElementById("cmdCount");
    if (!tabsWrap || !listWrap || !window.DANPUNG_CATEGORIES || !window.DANPUNG_COMMANDS) return;

    const cats = window.DANPUNG_CATEGORIES;
    const cmds = window.DANPUNG_COMMANDS;
    let currentCat = "all";
    let keyword = "";

    const flat = [];
    Object.keys(cats).forEach((ck) => {
      (cmds[ck] || []).forEach((item) => {
        flat.push({ ...item, catKey: ck, catLabel: cats[ck].label, catEmoji: cats[ck].emoji });
      });
    });

    const tabItems = [{ key: "all", label: `전체 (${flat.length})` }];
    Object.keys(cats).forEach((ck) => {
      tabItems.push({ key: ck, label: `${cats[ck].label} (${(cmds[ck] || []).length})` });
    });

    tabsWrap.innerHTML = tabItems
      .map((t) => `<button type="button" class="cmd-tab${t.key === "all" ? " active" : ""}" data-cat="${t.key}">${t.label}</button>`)
      .join("");

    tabsWrap.querySelectorAll(".cmd-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentCat = btn.getAttribute("data-cat");
        tabsWrap.querySelectorAll(".cmd-tab").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        render();
      });
    });

    if (searchEl) {
      searchEl.addEventListener("input", () => {
        keyword = searchEl.value.trim().toLowerCase();
        render();
      });
    }

    function render() {
      const rows = flat.filter((it) => {
        if (currentCat !== "all" && it.catKey !== currentCat) return false;
        if (!keyword) return true;
        return `${it.cmd} ${it.usage} ${it.summary} ${it.detail} ${it.catLabel}`.toLowerCase().includes(keyword);
      });

      if (countEl) countEl.textContent = `${rows.length}개 표시`;

      if (!rows.length) {
        listWrap.innerHTML = `<div class="cmd-empty">일치하는 명령어가 없습니다.</div>`;
        return;
      }

      listWrap.innerHTML = rows
        .map((it) => {
          const primary = it.cmd.split("·")[0].trim();
          return `
            <div class="cmd-row">
              <div>
                <div class="cmd-row-name">${escapeHtml(it.cmd)}</div>
                <span class="cmd-row-cat">${it.catEmoji} ${escapeHtml(it.catLabel)}</span>
              </div>
              <div>
                <div class="cmd-row-summary">${formatInline(it.summary)}</div>
                <p class="cmd-row-detail">${formatInline(it.detail)}</p>
                <div class="cmd-row-meta">사용법: <code>${escapeHtml(it.usage)}</code> · ${formatInline(it.cost_cd || "")}</div>
              </div>
              <button type="button" class="cmd-copy" data-copy="${escapeHtml(primary)}">복사</button>
            </div>
          `;
        })
        .join("");

      listWrap.querySelectorAll(".cmd-copy").forEach((btn) => {
        btn.addEventListener("click", () => {
          const txt = btn.getAttribute("data-copy");
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(() => {
              showToast("명령어 복사됨", `<code>${txt}</code>가 클립보드에 복사되었습니다.`, false);
            });
          }
        });
      });
    }

    render();
  }

  function bindLegalToc() {
    const links = document.querySelectorAll(".legal-toc a[href^='#']");
    if (!links.length) return;
    const sections = Array.from(links).map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    function onScroll() {
      let cur = sections[0]?.id || "";
      const y = window.scrollY + 100;
      for (const s of sections) {
        if (s.offsetTop <= y) cur = s.id;
      }
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${cur}`));
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function bindQrShare() {
    const copyBtn = document.getElementById("copySiteLinkBtn");
    if (!copyBtn) return;
    copyBtn.addEventListener("click", () => {
      const url = copyBtn.getAttribute("data-copy-url") || window.location.href;
      const done = () => {
        const orig = copyBtn.textContent;
        copyBtn.textContent = "✅ 주소 복사됨!";
        if (typeof showToast === "function") {
          showToast("링크 복사됨", `<code>${url}</code>가 클립보드에 복사되었습니다.`, false);
        }
        setTimeout(() => {
          copyBtn.textContent = orig;
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done).catch(() => {});
      } else {
        const ta = document.createElement("textarea");
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindLinks();
    bindMobileNav();
    bindDiscordPreview();
    initCommands();
    bindLegalToc();
    bindQrShare();
  });
})();
