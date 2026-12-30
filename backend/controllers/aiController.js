const mongoose = require("mongoose");
const Task = require("../models/Task");

const getGeminiText = (providerData) =>
  providerData?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text)
    .filter(Boolean)
    .join("\n")
    .trim();

exports.chat = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "A message is required.",
      });
    }
    if (message.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Your message is too long.",
      });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "AI chat is not configured.",
      });
    }

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-12)
          .filter(
            (item) =>
              item &&
              (item.role === "user" || item.role === "assistant") &&
              typeof item.content === "string" &&
              item.content.trim()
          )
          .map((item) => ({
            role: item.role === "assistant" ? "model" : "user",
            parts: [{ text: item.content.trim().slice(0, 2000) }],
          }))
      : [];

    const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const providerResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text:
                  "You are the InternTrack AI assistant. Help users manage internships and tasks. Be concise, practical, and accurate. If information is missing, ask a focused follow-up question.",
              },
            ],
          },
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 600,
          },
          contents: [
            ...recentHistory,
            {
              role: "user",
              parts: [{ text: message.trim() }],
            },
          ],
        }),
      }
    );

    if (!providerResponse.ok) {
      return res.status(502).json({
        success: false,
        message: "The AI provider could not generate a response.",
      });
    }

    const providerData = await providerResponse.json();
    const reply = getGeminiText(providerData);

    if (!reply) {
      return res.status(502).json({
        success: false,
        message: "The AI provider returned an empty response.",
      });
    }

    return res.status(200).json({
      success: true,
      reply,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "The AI provider or server encountered an error.",
    });
  }
};

exports.summarizeTask = async (req, res) => {
  try {
    const { taskId } = req.body;

    if (!taskId || !mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: "A valid task ID is required.",
      });
    }

    const task = await Task.findById(taskId).populate(
      "assignedTo",
      "name email role"
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    if (
      req.user.role === "Member" &&
      task.assignedTo?._id?.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this task.",
      });
    }

    const title = task.title?.trim();
    const description = task.description?.trim();

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "The task title and description are required.",
      });
    }
    if (title.length > 100 || description.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Task title or description is excessively long.",
      });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "AI summary is not configured.",
      });
    }

    const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const providerResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          generationConfig: {
            temperature: 0.2,
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Summarize the task briefly. Explain its purpose, important activities, and expected outcome. Do not invent details.\n\nTitle: ${title}\nDescription: ${description}`,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!providerResponse.ok) {
      return res.status(500).json({
        success: false,
        message: "The AI provider could not generate a summary.",
      });
    }

    const providerData = await providerResponse.json();
    const summary = providerData?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text)
      .filter(Boolean)
      .join("\n")
      .trim();

    if (!summary) {
      return res.status(500).json({
        success: false,
        message: "The AI provider returned an empty summary.",
      });
    }

    return res.status(200).json({
      success: true,
      summary,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "The AI provider or server encountered an error.",
    });
  }
};
