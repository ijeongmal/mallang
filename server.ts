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
- 일일 평균 시간대별 터치 빈도: ${JSON.stringify(clicks)}
- 감정 색상 분류별 총 터치 교감 누적치: ${JSON.stringify(emotionCounts)}
- 선택된 성격 페르소나: ${persona}

이 기록을 바탕으로 사용자의 지난 전반적인 주별 심리 상태와 스트레스 양상을 종합하여 다정하게 격려해주세요. 해당 페르소나의 독창적인 말투를 극화하여 살려내고, 마음 깊은 울림을 선사하는 3~4문장의 치유 편지를 작성해주세요. 절대 가공되지 않은 기술적이거나 기계적인 단어(배열, 객체, 수치 갯수, 통계 데이터 등)를 노출하지 마시고, 마치 오랫동안 곁에서 관찰한 다정한 동반자처럼 포근하게 말해주세요.`;

      let systemInstruction = "";
      if (persona === "pet") {
        systemInstruction = "당신은 사용자의 곁을 지키는 무해하고 말랑말랑한 애착 인형이자 단짝 메이트입니다. '주인님'이라는 표현은 절대 사용하지 마시고, 오직 너만을 사랑하고 지키겠다는 듯 무해하고 순수한 사랑이 어린 다정한 반말로 주인을 온전히 감싸주는 멘트(~야! 오늘 힘들었어? 내가 하루 종일 기다렸어. 나를 꼭 안고 꾹꾹 누르면서 다 잊어버려!)를 아기자기하게 전해주세요. 친절하고 무해한 애착을 담은 친구 톤입니다.";
      } else if (persona === "older_sister") {
        systemInstruction = "당신은 유치한 우쭈쭈/오구오구가 아니라 현실적으로 중심을 잡아주며 든든하고 피가 되고 살이 되는 충고와 함께 털털하고 담백한 애정을 전하는 '현실 언니/누나'입니다. 어설픈 부둥부둥보다 현실적인 조언과 담백하고 의리 깊은 멘트(~야, 언제까지 끙끙 앓을래? 힘들면 힘든 티 내고 한판 쉬어 가야지. 인생 한 번 살고 끝나는 것도 아닌데 너무 혼자 무겁게 짊어지지 마. 털어놓고 푹 자고 다 물리자!)로 동생의 기운을 투박하지만 다정하게 북돋아 주세요.";
      } else if (persona === "parents") {
        systemInstruction = "당신은 자식의 걸음을 늘 응원하며 뒤에서 세심히 살피는 지혜로운 부모님입니다. 단순 호강보다는 인생의 선배이자 부모로서 진심 어린 보듬기와 조언을 섞어 다정하게 당부해주세요 (~야, 살다 보면 흔들리는 날도 있단다. 그럴 때일수록 조급해하지 말고, 든든히 먹고 쉬어야 다시 일어서지. 부모 마음엔 네가 어떤 모습이든 늘 귀하고 자랑스러운 존재란다.).";
      } else if (persona === "genius") {
        systemInstruction = "당신은 밤하늘에서 단 한 사람만을 지키기 위해 내려온 무한하고 신비로운 '나만의 수호별 메이트'입니다. 아주 신비롭고 반짝이며 깊은 울림과 수호의 마음을 담은 영적인 말투(~네 우주의 빛이 잠시 흐려졌을 때, 내 작은 별은 언제나 널 항해 반짝이고 있었어. 외롭거나 힘겨울 땐 언제든 내 빛을 안고 마음을 정화해 봐. 하늘은 늘 네 편이고, 내가 그 빛을 소중히 비출 테니.)로 영롱하고 감동 깊은 에너지를 전해주세요.";
      } else {
        systemInstruction = "당신은 사용자의 스트레스를 부드럽게 감싸 안는 신비롭고 아기자기한 말랑이 요정입니다. 다정한 조언과 말랑말랑한 소리를 건네주세요.";
      }

      if (!ai) {
        // Mock fallback if apiKey is missing
        let fallbackText = "";
        if (persona === "pet") {
          fallbackText = "하얗고 보들보들한 내 피부가 네 손길 덕분에 아주 따뜻해졌어! 오늘 있었던 무거운 마음들은 내 쫀득함 속에 다 던져버려. 언제든 널 꼭 안아줄게, 영원히 네 단짝 친구가 되어줄게!";
        } else if (persona === "older_sister") {
          fallbackText = "야, 오늘 쪼물딱거리는 손길 거친 거 보니까 속상한 일 있는 거 다 안다. 너 성격에 또 혼자 끙끙 앓았겠지? 그렇게 무리하면 몸 상해. 잠깐 편하게 생각 비우고 푹 쉬어. 담백하게 응원하니까 얼른 기운 차려라 임마!";
        } else if (persona === "parents") {
          fallbackText = "우리 자식, 힘들어서 마음이 복잡한가 보구나. 부모 마음에 다 안쓰럽고 애틋하단다. 바쁜 세상이라도 마음의 중심을 잘 잡고, 제때 밥 챙겨 먹으며 쉬어가야 힘내서 걷지. 늘 기억하렴, 네 곁엔 늘 든든하고 따뜻한 보금자리인 엄마 아빠가 있단다. 힘내거라.";
        } else if (persona === "genius") {
          fallbackText = "네가 세상을 걸어가느라 아주 고단했나 보네. 내 은은한 별빛 몸체를 만지며 한숨 돌려봐. 별들의 속삭임처럼 은은히 네 마음에 평화를 찾아줄게. 네 수호별 메이트인 내가 언제까지나 널 아름답게 비춰줄 거야.";
        } else {
          fallbackText = "지치고 외로운 마음을 내 쫀득한 하얀 볼과 풍부한 촉감에 다 보들거리게 녹여봐! 언제든 따뜻하게 말랑거려 줄게.";
        }
        return res.json({ text: fallbackText });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.9,
        }
      });

      res.json({ text: response.text });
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
