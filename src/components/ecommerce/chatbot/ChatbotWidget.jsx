// ChatbotWidget.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaRobot, FaTimes } from "react-icons/fa";
import { sendMessageToBot } from "../../../services/chatService";
import { getUserIdFromToken } from "../../../utils/auth";
import { getUserById } from "../../../services/userService";
import styles from "./ChatbotWidget.module.css";

const ChatbotWidget = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const navigate = useNavigate();

  const toggleChat = () => setOpen(!open);

  // Only fetch recommendations for authenticated users
  useEffect(() => {
    if (open && messages.length === 0 && localStorage.getItem("token")) {
      fetchRecommendations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const userId = getUserIdFromToken();
      
      if (!userId) {
        setMessages([{
          role: "bot",
          content: "Please log in to get personalized recommendations and use the chatbot.",
          showLoginPrompt: true
        }]);
        return;
      }

      // Fetch user profile to get university and faculty
      const userData = await getUserById(userId);
      const { university, faculty } = userData;

      // Create personalized message
      const message = university && faculty
        ? `recommend products near ${university} ${faculty}`
        : "recommend tools";

      const response = await sendMessageToBot(message);
      
      // DEBUG: Log the full response structure
      console.log("=== CHATBOT RESPONSE DEBUG ===");
      console.log("Full response:", response);
      console.log("Response type:", typeof response);
      console.log("Is array?", Array.isArray(response));
      console.log("Response keys:", response ? Object.keys(response) : 'null');
      console.log("==============================");

      if (response.authenticated === false) {
        setMessages([{
          role: "bot",
          content: "Please log in to get personalized recommendations and use the chatbot.",
          showLoginPrompt: true
        }]);
      } else {
        // The response IS the array of products directly
        const products = Array.isArray(response) ? response : 
                        (response.recommendations || response.products || response.data || response.results || []);
        
        console.log("Extracted products:", products);
        console.log("Products count:", products.length);
        
        const botMsg = {
          role: "bot",
          content: university && faculty 
            ? `Here are recommended products for ${university}, ${faculty}:`
            : "Here are some recommended tools:",
          products: products
        };
        
        setMessages([botMsg]);
        
        // If no products, show a message
        if (products.length === 0) {
          setMessages([{
            role: "bot",
            content: "No products found at the moment. Try searching for something specific!"
          }]);
        }
      }
    } catch (err) {
      console.error("Chatbot error:", err);
      
      setMessages([{
        role: "bot",
        content: "An error occurred while fetching recommendations. Please try again or type a message.",
      }]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await sendMessageToBot(input);

      if (response.authenticated === false) {
        const botMsg = {
          role: "bot",
          content: response.error || "Please log in to use the chatbot.",
          showLoginPrompt: true
        };
        setMessages(prev => [...prev, botMsg]);
      } else if (response.error) {
        const botMsg = {
          role: "bot",
          content: response.error
        };
        setMessages(prev => [...prev, botMsg]);
      } else {
        // Handle both array responses and object responses
        const products = Array.isArray(response) ? response :
                        (response.recommendations || response.products || response.data || []);
        
        const botMsg = {
          role: "bot",
          content: response.reply || response.message || "",
          products: products
        };
        setMessages(prev => [...prev, botMsg]);
      }
    } catch (err) {
      console.error("Chatbot error:", err);
      setMessages(prev => [...prev, { 
        role: "bot", 
        content: "An error occurred while contacting the server." 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const renderBotMessage = (msg) => {
    if (msg.showLoginPrompt) {
      return (
        <div>
          <div>{msg.content}</div>
          <button
            className={styles.loginBtn}
            onClick={() => navigate('/login')}
          >
            Log In
          </button>
        </div>
      );
    }

    const hasProducts = msg.products && Array.isArray(msg.products) && msg.products.length > 0;
    const displayedProducts = showAll ? (msg.products || []) : (msg.products || []).slice(0, 3);

    return (
      <div>
        {/* Show text content if exists */}
        {msg.content && <div className={styles.botText}>{msg.content}</div>}
        
        {/* Show products if exist */}
        {hasProducts && (
          <div style={{ marginTop: '10px' }}>
            {displayedProducts.map(product => (
              <div key={product.id} className={styles.productPreview}>
                <div
                  className={styles.productTitle}
                  style={{ cursor: 'pointer', color: '#007bff', textDecoration: 'underline' }}
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  {product.title}
                </div>
                <div className={styles.productMeta}>
                  Seller: {product.seller?.first_name || product.seller?.name || 'N/A'} | 
                  University: {product.university || 'N/A'} | 
                  Faculty: {product.faculty || 'N/A'} | 
                  Price: ${product.price || 'N/A'} | 
                  Condition: {product.condition || 'N/A'}
                </div>
              </div>
            ))}

            {msg.products.length > 3 && (
              <button
                className={styles.seeMoreBtn}
                onClick={() => setShowAll(!showAll)}
              >
                {showAll ? "Show Less" : `See ${msg.products.length - 3} more`}
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div className={styles.widgetWrapper}>
      {!open && (
        <button className={styles.chatButton} onClick={toggleChat}>
          <FaRobot />
        </button>
      )}

      {open && (
        <div className={styles.chatBox}>
          <div className={styles.chatHeader}>
            Chatbot
            <FaTimes style={{ cursor: "pointer" }} onClick={toggleChat} />
          </div>

          <div className={styles.chatMessages}>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`${styles.message} ${msg.role === "user" ? styles.user : styles.bot}`}
              >
                {msg.role === "user" ? msg.content : renderBotMessage(msg)}
              </div>
            ))}
            {loading && (
              <div className={`${styles.message} ${styles.bot}`}>
                <div className={styles.typing}>
                  <div className={styles.dot}></div>
                  <div className={styles.dot}></div>
                  <div className={styles.dot}></div>
                </div>
              </div>
            )}
          </div>

          <div className={styles.chatInput}>
            <input
              type="text"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button onClick={sendMessage}>Send</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatbotWidget;