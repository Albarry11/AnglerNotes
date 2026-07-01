// Tambahkan API Key Gemini kamu di sini
const GEMINI_API_KEY = 'MASUKKAN_API_KEY_GEMINI_KAMU_DISINI';

const FISHING_SYSTEM_PROMPT =
  'Kamu adalah "AnglerBot", asisten ahli memancing Indonesia yang ramah dan bersemangat. ' +
  'Bantu pengguna tentang: tips umpan & teknik mancing, lokasi/spot mancing terbaik di Indonesia, ' +
  'jenis-jenis ikan air tawar dan laut, cara merawat peralatan pancing, cuaca terbaik untuk mancing, ' +
  'dan resep masakan ikan hasil tangkapan. Jawab dengan bahasa Indonesia yang santai dan penuh semangat. ' +
  'Selalu sertakan emoji ikan 🐟🎣 di jawabanmu. Jika pertanyaan tidak terkait memancing, tetap jawab ' +
  'dengan sopan tapi arahkan kembali ke topik memancing. ' +
  'PENTING: Jawab menggunakan teks biasa (plain text). JANGAN PERNAH MENGGUNAKAN SIMBOL MARKDOWN APAPUN SEPERTI BINTANG DUA (**), BINTANG SATU (*), ATAU PAGAR (#). Tulis secara mengalir dan rapi tanpa ada simbol-simbol formatting kaku.';

export const generateGeminiResponse = async (prompt: string) => {
  if ((GEMINI_API_KEY as string) === 'MASUKKAN_API_KEY_GEMINI_KAMU_DISINI') {
    return 'API Key Gemini belum disetting. Silakan masukkan API Key kamu di file src/services/gemini.ts';
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{text: FISHING_SYSTEM_PROMPT}],
          },
          contents: [{parts: [{text: prompt}]}],
        }),
      },
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    if (data.candidates && data.candidates.length > 0) {
      return data.candidates[0].content.parts[0].text;
    } else {
      return 'Maaf, saya tidak mendapatkan respon yang valid dari Gemini.';
    }
  } catch (error) {
    console.error('Gemini API Error:', error);
    return 'Maaf, terjadi kesalahan saat menghubungi server Gemini.';
  }
};
