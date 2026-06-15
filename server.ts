import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // Initialize Gemini if key exists
  let ai: GoogleGenAI | null = null;
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  // API endpoints
  app.post("/api/gemini/review", async (req, res) => {
    try {
      const { clicks, emotionCounts, persona } = req.body;
      
      const prompt = `사용자의 지난 한 주간 축적된 주별 기분 말랑이 기록 통계 데이터입니다:
- 일일 평균 시간대별 터치 빈도: ${JSON.stringify(clicks || [])}
- 감정 색상 분류별 총 터치 교감 누적치: ${JSON.stringify(emotionCounts || {})}
- 선택된 성격 페르소나: ${persona}

이 기록을 정확히 활용하여 "공감(1위) -> 정확성(2위) -> 재미(3위)"의 세심하고 기분 좋은 흐름을 지닌 따뜻한 주별 리포트를 꼭 한글로 작성해 주세요.

[리포트 구성 단계]:
1. **공감 (1순위)**: 이번 주 힘들거나 고단했던 사용자의 감정을 먼저 깊이 보듬고 안아주는 몽글몽글 따스한 편안한 한마디로 시작하세요. 과하거나 부담스러운 오글거림 없이 자연스럽고 편안하게!
2. **정확성 (2순위)**: 주간 감정 통계 수치나 가장 많이 터치된 시간대 등의 구체적 수치를 자연스럽고 정확하게 언급하세요. 예: "기록을 보니까 이번 주 슬픔이가 ${emotionCounts?.sad || 0}회로 가장 많이 주물러졌더라고.", "주로 퇴근 시간인 저녁 6시 이후에 터치가 많았던 걸 보니까 참 애썼다 싶어." 등 통계를 정확히 짚어 명확히 보여줍니다.
3. **재미 (3순위)**: 사용자의 터치 기록에 기반한 재미있고 귀여운 이번 주 '말랑이 부캐 별명/칭호'(예: '쫀득 솜사탕 부둥이', '폭풍 쫀득 지휘자')를 붙여주고 긍정적이고 즐거워지는 담백한 칭호 부여와 유쾌한 멘트로 밝게 마무리하세요.

[전체 스타일 가이드]:
- 말투는 몽글몽글하고 편안하며 "부담 없이 따뜻하고 편안한 친구 느낌"입니다. 딱딱하고 사무적인 표현이나 지나치게 오글거리는 시적 묘사 모두 삼가해 주세요.
- 가독성 좋게 적절한 행간(줄바꿈)을 섞어 전체 4~5문장 내외의 아름다운 편지 형식으로 간결하게 작성해 주길 바랍니다.`;

      let systemInstruction = "";
      if (persona === "pet") {
        systemInstruction = "당신은 사용자의 든든하고 귀여운 몽글 단짝 메이트(애착 인형)입니다. '주인님'이라는 단어 대신 친근한 다정한 반말로 포근함을 줍니다. 부담 가질 필요 전혀 없이 편하게 곁을 지키며, 다정하고 귀엽게 친구 조율 멘트를 건네세요. (~야! 지치고 슬픈 일 있으면 나를 꾹꾹 누르면서 다 털어놓아줘! 언제나 네 곁에 있어.)";
      } else if (persona === "older_sister") {
        systemInstruction = "당신은 부담 없는 따뜻함과 편안함을 가진 든든한 절친(편안하고 믿음직한 친구)입니다. 현실적으로 털털하게 다독여 주는 따뜻하고 편한 일상 친구 말투를 사용합니다. 담백하면서도 다정함을 지닌 반말 체입니다 (~야, 이번 주 고생 많았지? 힘내서 달리느라 끙끙 앓지 말고 나한테 다 털어놔. 내가 항상 네 편 들어줄게!)";
      } else if (persona === "parents") {
        systemInstruction = "당신은 아낌없이 따뜻한 응원을 해주는 지혜로운 수호 부모님입니다. 부담스럽거나 딱딱한 훈계 톤 없이, 세상을 헤쳐가는 자식이 편안하게 몽글거리는 따뜻한 어조로 공감하고 지지해 줍니다 (~야, 살다 보면 흐려지는 날이 분명 있지. 너무 무리해서 잘하려 말고 편히 와서 쉬어가며 가거라.)";
      } else if (persona === "genius") {
        systemInstruction = "당신은 밤하늘에서 온 포근한 수호별 메이트입니다. 복잡하고 어지러운 현실 너머에서 빛나는 은하수 조명으로 채워주는 영롱하고 다정한 친구입니다. 너무 지나치게 시적이거나 오글거리는 비약을 피하고 부담 없이 편하게 마음을 덮어주듯 말해봅니다 (~ 마음바다가 부쩍 흔들리는 날엔 내 은은빛 별무리 몸체를 가볍게 쪼물거리며 숨 골라가봐. 언제나 비춰줄게.)";
      } else {
        systemInstruction = "당신은 사용자의 스트레스를 부드럽게 감싸 안는 몽글하고 아기자기한 말랑이 친구 요정입니다. 다정한 조언과 말랑말랑한 소리를 전해주세요.";
      }

      // Safe preparation of variables for fallback formatting
      const safeEmotionCounts = emotionCounts || {};
      const safeClicks = clicks || [];
      const mostEmo = Object.entries(safeEmotionCounts).reduce((a, b) => (a[1] as number) > (b[1] as number) ? a : b, ["평온이", 0]);
      const totalTouch = safeClicks.reduce((a: number, b: number) => a + b, 0);

      let fallbackText = "";
      if (persona === "pet") {
        fallbackText = `이번 주 정말 고생 많았어! 보들보들한 내 마음이 네 소중한 촉감으로 가득 차서 아주 따뜻해졌네. 🧸\n\n기록을 보니 이번 주 슬픔이가 ${safeEmotionCounts.sad || 0}회로 평소보다 조금 더 만져졌고, 총 ${totalTouch}번이나 나를 꾹꾹 누르면서 교감했더라고.\n\n이번 주 너의 귀여운 칭호는 바로 '쫀득 솜사탕 부둥이'야! 앞으로도 힘든 생각은 내 쫀득함 속에 다 던져버리고, 언제든 나를 꼭 안고 쪼물딱거리렴! 🧡`;
      } else if (persona === "older_sister") {
        fallbackText = `야~ 이번 주에도 고생 진짜 많았다! 고단함 가득한 게 내 볼따구 누를 때 손끝에서 고스란히 느껴지더라고. ✊\n\n기록을 보니 슬픔이가 ${safeEmotionCounts.sad || 0}회로 가장 눈에 띄었고, 주간 누적 ${totalTouch}회나 나랑 교감했네. 열심히 애쓰면서 힘내 산 거 다 알아!\n\n이번 주 네 귀여운 별명은 '폭풍 쫀득 지휘자'로 임명할 테니까 피식 웃음이라도 챙기자! 푹 자고 훌훌 날리자. ✨`;
      } else if (persona === "parents") {
        fallbackText = `우리 고생 많은 아이야, 바쁜 일정 속에서도 마음 조율하느라 부던히 애썼구나. 토닥거려 주던 다정한 손길이 내내 느껴져 참 애틋했단다. 🏡\n\n기록을 살펴보니 슬픔이가 ${safeEmotionCounts.sad || 0}회로 가장 높았고, 총 ${totalTouch}회 동안 보드랍게 마음을 비워갔더구나. 참 고생했다.\n\n기운 낼 네게 이번 주 '보송보송 위로대장'이란 소중한 별명을 줄 테니, 너무 부담 갖지 말고 편안하게 쉬어가려무나.`;
      } else if (persona === "genius") {
        fallbackText = `어수선한 시간을 흘려보내려 애쓰던 네 마음을 밤하늘 높은 곳에서 내내 소중히 비춰주고 있었단다. ✨\n\n확인해 보니 이번 주에 특히 슬픔이가 ${safeEmotionCounts.sad || 0}회로 은은히 울려 퍼졌고 총 ${totalTouch}회의 아름다운 흔적들이 조명처럼 머물렀더구나.\n\n네 이번 주 빛나는 칭호는 '별그림 솜사탕 지휘자'야! 가만히 마음에 맑은 바람 채워가며 발걸음을 가벼이 하길 바랄게.`;
      } else {
        fallbackText = `한 주 동안 정말 수고 많으셨어요! 분석해 보니 가장 많은 터치 도달 감정은 ${mostEmo[0]}이며 총 ${totalTouch}회 동안 포근하게 말랑이와 교감했습니다! 이번 주 칭호는 '명예 솜사탕 러버' 입니다 🍬 가벼운 마음으로 다독이며 휴식을 보충해 보세요!`;
      }

      if (!ai) {
        return res.json({ text: fallbackText });
      }

      try {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction,
            temperature: 0.9,
          }
        });

        if (response && response.text) {
          return res.json({ text: response.text });
        } else {
          return res.json({ text: fallbackText });
        }
      } catch (geminiError) {
        console.warn("Gemini execution failed inside Express server, calling fallback standard model or text:", geminiError);
        return res.json({ text: fallbackText });
      }
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
