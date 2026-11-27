
const API_URL = "https://web-based-chatbot.onrender.com/chat";

let chatHistory = [];

const sendMessage = async () => {
    const inputBox = document.getElementById("inputbox");
    const userInput = inputBox.value.trim();

    if (userInput === "") return;

    chatHistory.push({
        role: "user",
        parts: [{ text: userInput }]
    });

    displayMessage(userInput, "user");
    inputBox.value = "";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                chatHistory: chatHistory
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error?.message || data.error || "API request failed");
        }

        const aiResponse =
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            "No response received";

        chatHistory.push({
            role: "model",
            parts: [{ text: aiResponse }]
        });

        displayMessage(aiResponse, "ai");

    } catch (error) {
        console.error("Chatbot error:", error);
        displayMessage("Sorry, something went wrong. Please try again.", "ai");
    }
};

const displayMessage = (message, sender) => {
    const chatWindow = document.getElementById("chatWindow");

    const messageDiv = document.createElement("div");
    messageDiv.classList.add("message");
    messageDiv.classList.add(`${sender}-message`);

    messageDiv.textContent = message;

    chatWindow.appendChild(messageDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
};

// Send message when Enter is pressed
document.getElementById("inputbox").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        sendMessage();
    }
});

// Send button
document.querySelector(".sendbutton").addEventListener("click", sendMessage);

// Reset chat
document.querySelector(".resetChat").addEventListener("click", () => {
    const resetButton = document.querySelector(".resetChat");

    resetButton.classList.add("rotate");

    setTimeout(() => {
        resetButton.classList.remove("rotate");
    }, 500);

    chatHistory = [];
    document.getElementById("chatWindow").innerHTML = "";
});
