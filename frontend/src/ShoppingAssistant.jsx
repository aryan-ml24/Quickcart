import { useEffect, useRef, useState } from "react";

const SUGGESTED_QUESTIONS = [
  "Suggest a laptop under ₹50,000",
  "Show popular headphones",
  "Compare Quick Laptop Pro and Galaxy S26 Ultra",
  "How can I apply a coupon?"
];

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "best", "by", "can", "for", "find", "good", "help",
  "i", "in", "me", "of", "on", "or", "product", "products", "recommend",
  "show", "suggest", "the", "to", "under", "what", "with"
]);

function normalizeText(value) {
  return String(value || "").toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function getProductAliases(product) {
  const name = product.name.split("(")[0].trim();
  const words = name.split(/\s+/);
  return [...new Set([
    normalizeText(product.name),
    normalizeText(name),
    normalizeText(words.slice(0, 3).join(" ")),
    normalizeText(words.slice(0, 2).join(" "))
  ].filter(Boolean))].sort((first, second) => second.length - first.length);
}

function findMentionedProducts(question, products) {
  const normalizedQuestion = normalizeText(question);
  return products
    .map((product) => ({
      product,
      matchLength: getProductAliases(product)
        .filter((alias) => normalizedQuestion.includes(alias))
        .reduce((longest, alias) => Math.max(longest, alias.length), 0)
    }))
    .filter((match) => match.matchLength > 0)
    .sort((first, second) => second.matchLength - first.matchLength)
    .map(({ product }) => product);
}

function getProductText(product) {
  return normalizeText(`${product.name} ${product.category} ${product.specs || product.description || ""}`);
}

function getTopic(question) {
  const normalizedQuestion = normalizeText(question);
  if (/\b(headphone|headphones|headset|headsets|earbud|earbuds|audio|anc)\b/.test(normalizedQuestion)) {
    return { terms: ["headphone", "headset", "earbud", "audio", "anc"] };
  }
  if (/\b(laptop|notebook)\b/.test(normalizedQuestion)) {
    return { terms: ["laptop", "notebook"] };
  }
  if (/\b(smartphone|smartphones|mobile|mobiles|phone|phones)\b/.test(normalizedQuestion)) {
    return { category: "mobile", terms: ["phone", "mobile"] };
  }
  if (/\b(desktop|workstation|computer|computers|pc|console)\b/.test(normalizedQuestion)) {
    return { terms: ["desktop", "workstation", "computer", "console", "laptop"] };
  }
  if (/\b(accessory|accessories)\b/.test(normalizedQuestion)) return { category: "accessories" };
  if (/\belectronics?\b/.test(normalizedQuestion)) return { category: "electronics" };
  return null;
}

function matchesTopic(product, topic) {
  if (!topic) return true;
  if (topic.category && product.category !== topic.category) return false;
  if (!topic.terms) return true;
  const text = getProductText(product);
  return topic.terms.some((term) => text.includes(term));
}

function parseBudget(question) {
  const match = question.match(
    /(?:under|below|less than|up to|within|budget(?:\s+(?:of|is))?|max(?:imum)?(?:\s+of)?)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*(k)?/i
  );
  if (!match) return null;
  const amount = Number(match[1].replace(/,/g, ""));
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return match[2] ? amount * 1000 : amount;
}

function productMatchesKeywords(product, question) {
  const keywords = normalizeText(question)
    .split(" ")
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word) && !/^\d+$/.test(word));
  if (!keywords.length) return false;
  const text = getProductText(product);
  const synonyms = {
    headphones: ["headphone", "headset", "earbud", "audio", "anc"],
    headset: ["headphone", "headset", "earbud", "audio", "anc"],
    laptop: ["laptop", "notebook"],
    smartphones: ["smartphone", "phone", "mobile"],
    mobile: ["smartphone", "phone", "mobile"],
    computer: ["desktop", "workstation", "computer", "console", "laptop"]
  };
  return keywords.some((keyword) => (synonyms[keyword] || [keyword]).some((term) => text.includes(term)));
}

function findProductForPhrase(phrase, products) {
  const normalizedPhrase = normalizeText(phrase);
  if (!normalizedPhrase) return null;
  const exactMatch = products.find((product) =>
    getProductAliases(product).some((alias) => alias === normalizedPhrase || normalizedPhrase.includes(alias))
  );
  if (exactMatch) return exactMatch;

  const terms = normalizedPhrase.split(" ").filter((term) => term.length > 1);
  if (!terms.length) return null;
  const candidates = products
    .map((product) => {
      const productText = getProductText(product);
      const score = terms.filter((term) => productText.includes(term)).length / terms.length;
      return { product, score };
    })
    .filter((candidate) => candidate.score >= 0.6)
    .sort((first, second) => second.score - first.score);
  return candidates[0]?.product || null;
}

function getComparedProducts(question, products) {
  const comparePhrase = question.match(/\bcompare\b([\s\S]*)/i)?.[1] || "";
  const segments = comparePhrase.split(/\s+(?:and|vs\.?|versus|with)\s+/i).filter(Boolean);
  if (segments.length >= 2) {
    const first = findProductForPhrase(segments[0], products);
    const second = findProductForPhrase(segments[1], products);
    if (first && second && first.id !== second.id) return [first, second];
  }
  return findMentionedProducts(question, products).slice(0, 2);
}

function getAssistantResponse(question, products, formatPrice) {
  if (!products.length) {
    return { text: "The catalog is empty right now, so I cannot make product recommendations." };
  }

  const normalizedQuestion = normalizeText(question);
  const topic = getTopic(question);
  const availableProducts = products.filter((product) => product.stock > 0);

  if (/\b(coupon|coupons|discount|promo code)\b/.test(normalizedQuestion)) {
    return {
      text: "This demo supports WELCOME10 for 10% off and SAVE200 for ₹200 off eligible carts of ₹2,000 or more. Enter a code in the cart summary; discounts are simulated locally."
    };
  }

  if (/\b(checkout|payment|pay|order)\b/.test(normalizedQuestion)) {
    return {
      text: "Add items to your cart, choose Proceed to checkout, then complete delivery details, review the order, and select Cash on Delivery or the clearly labelled online-payment simulation. No payment is processed and the order is a local demo record."
    };
  }

  if (/\b(compare|versus|vs)\b/.test(normalizedQuestion)) {
    const comparedProducts = getComparedProducts(question, products);
    if (comparedProducts.length === 2) {
      return {
        text: "Here is a side-by-side comparison from the current catalog.",
        comparisonIds: comparedProducts.map((product) => product.id)
      };
    }
    return {
      text: "I can compare two catalog items. Include both product names, for example: “Compare Quick Laptop Pro and Galaxy S26 Ultra.”"
    };
  }

  const budget = parseBudget(question);
  const hasBudgetIntent = /\b(budget|under|below|less than|up to|within)\b/.test(normalizedQuestion);
  if (budget !== null) {
    const matches = availableProducts
      .filter((product) => product.price <= budget && matchesTopic(product, topic))
      .sort((first, second) => first.price - second.price)
      .slice(0, 4);
    if (matches.length) {
      return {
        text: `These in-stock ${topic ? "matches" : "products"} fit within ${formatPrice(budget)}.`,
        productIds: matches.map((product) => product.id)
      };
    }
    const nearest = products
      .filter((product) => product.stock > 0 && matchesTopic(product, topic))
      .sort((first, second) => Math.abs(first.price - budget) - Math.abs(second.price - budget))[0];
    if (nearest) {
      return {
        text: `I could not find an in-stock match within ${formatPrice(budget)}. The closest catalog match is ${nearest.name} at ${formatPrice(nearest.price)}, which is outside that budget.`,
        productIds: [nearest.id]
      };
    }
    return { text: `I could not find an in-stock catalog match within ${formatPrice(budget)}. Try a higher budget or another product type.` };
  }
  if (hasBudgetIntent) {
    return { text: "What is your maximum budget? Send an amount such as “under ₹50,000” and I will check the current catalog." };
  }

  const mentionedProducts = findMentionedProducts(question, products);
  if (/\b(alternative|alternatives|unavailable|out of stock|not available)\b/.test(normalizedQuestion)) {
    const unavailableProduct = mentionedProducts.find((product) => product.stock === 0)
      || products.find((product) => product.stock === 0 && matchesTopic(product, topic));
    if (unavailableProduct) {
      const alternatives = availableProducts
        .filter((product) => product.id !== unavailableProduct.id && product.category === unavailableProduct.category)
        .sort((first, second) => second.rating - first.rating)
        .slice(0, 4);
      return alternatives.length
        ? {
          text: `${unavailableProduct.name} is out of stock. Here are available alternatives from the same category.`,
          productIds: alternatives.map((product) => product.id)
        }
        : { text: `${unavailableProduct.name} is out of stock, and there are no in-stock alternatives in its category right now.` };
    }
  }

  if (/\b(highest rated|highly rated|top rated|best rated|rating)\b/.test(normalizedQuestion)) {
    const matches = availableProducts
      .filter((product) => product.rating >= 4.8 && matchesTopic(product, topic))
      .sort((first, second) => second.rating - first.rating || second.reviews - first.reviews)
      .slice(0, 4);
    return matches.length
      ? { text: "These available products have the highest ratings in the current catalog.", productIds: matches.map((product) => product.id) }
      : { text: "I could not find a highly rated in-stock match for that product type." };
  }

  if (/\b(popular|best seller|bestseller|trending)\b/.test(normalizedQuestion)) {
    const matches = availableProducts
      .filter((product) => matchesTopic(product, topic))
      .sort((first, second) => second.reviews - first.reviews || second.rating - first.rating)
      .slice(0, 4);
    return matches.length
      ? { text: "Here are popular in-stock picks, ranked by the review counts in this demo catalog.", productIds: matches.map((product) => product.id) }
      : { text: "I could not find popular in-stock products for that category yet." };
  }

  if (/\b(student|students|student friendly)\b/.test(normalizedQuestion)) {
    const matches = availableProducts
      .filter((product) => product.price <= 50000)
      .sort((first, second) => first.price - second.price || second.rating - first.rating)
      .slice(0, 4);
    return matches.length
      ? { text: "Here are relatively affordable in-stock options from the demo catalog. Check the listed specs to see what suits a student setup.", productIds: matches.map((product) => product.id) }
      : { text: "I could not find in-stock student-friendly options in the current catalog." };
  }

  if (/\b(available|in stock|stock)\b/.test(normalizedQuestion) && mentionedProducts.length) {
    return {
      text: mentionedProducts.slice(0, 3).map((product) =>
        `${product.name}: ${product.stock > 0 ? `${product.stock} in stock` : "out of stock"}.`
      ).join(" "),
      productIds: mentionedProducts.slice(0, 3).map((product) => product.id)
    };
  }

  const matches = products
    .filter((product) => matchesTopic(product, topic) && productMatchesKeywords(product, question))
    .sort((first, second) => second.rating - first.rating || second.reviews - first.reviews)
    .slice(0, 4);
  if (matches.length) {
    return {
      text: "I found these catalog matches for your search.",
      productIds: matches.map((product) => product.id)
    };
  }

  return {
    text: "I can help with catalog keywords, product categories, budgets, comparisons, availability, student picks, coupons, and demo checkout. Try a specific product name or ask for something like “show popular headphones.”"
  };
}

function createWelcomeMessage(id) {
  return {
    id,
    role: "assistant",
    text: "Hi! I’m the QuickCart shopping assistant demo. I use simple rules and the current product catalog - no AI model is connected. Ask me about products, budgets, comparisons, stock, coupons, or checkout.",
    suggestions: SUGGESTED_QUESTIONS
  };
}

function AssistantProductImage({ product }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [product.image]);

  if (failed || !product.image) {
    return <span className="assistant-product-placeholder" aria-hidden="true">QC</span>;
  }

  return (
    <img
      src={product.image}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

function AssistantProductCard({
  product,
  isSaved,
  isComparing,
  categoryLabel,
  formatPrice,
  onAddToCart,
  onToggleWishlist,
  onViewProduct,
  onCompare,
  disabled
}) {
  return (
    <article className="assistant-product-card">
      <div className="assistant-product-summary">
        <AssistantProductImage product={product} />
        <div className="assistant-product-info">
          <strong>{product.name}</strong>
          <span>{categoryLabel(product.category)} · {product.rating.toFixed(1)} ★</span>
          <b>{formatPrice(product.price)}</b>
          <span className={product.stock > 0 ? "assistant-stock-available" : "assistant-stock-out"}>
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </span>
        </div>
      </div>
      <div className="assistant-product-actions">
        <button type="button" onClick={() => onViewProduct(product)} disabled={disabled}>View product</button>
        <button type="button" onClick={() => onAddToCart(product)} disabled={disabled || product.stock < 1}>Add to cart</button>
        <button
          type="button"
          className={isSaved ? "is-saved" : ""}
          aria-pressed={isSaved}
          onClick={() => onToggleWishlist(product)}
          disabled={disabled}
        >
          {isSaved ? "Remove from wishlist" : "Add to wishlist"}
        </button>
        <button
          type="button"
          className={isComparing ? "is-comparing" : ""}
          aria-pressed={isComparing}
          aria-label={isComparing ? `${product.name} selected to compare` : `Compare ${product.name}`}
          onClick={() => onCompare(product)}
          disabled={disabled}
        >
          {isComparing ? "Selected" : "Compare products"}
        </button>
      </div>
    </article>
  );
}

function ProductComparison({ products, categoryLabel, formatPrice }) {
  if (products.length !== 2) return null;
  const [first, second] = products;
  const rows = [
    ["Price", formatPrice(first.price), formatPrice(second.price)],
    ["Rating", `${first.rating.toFixed(1)} / 5`, `${second.rating.toFixed(1)} / 5`],
    ["Category", categoryLabel(first.category), categoryLabel(second.category)],
    ["Availability", first.stock > 0 ? `${first.stock} in stock` : "Out of stock", second.stock > 0 ? `${second.stock} in stock` : "Out of stock"],
    ["Details", first.specs || first.description || "Details not listed", second.specs || second.description || "Details not listed"]
  ];

  return (
    <div className="assistant-comparison-wrap">
      <table className="assistant-comparison">
        <caption>Product comparison</caption>
        <thead>
          <tr>
            <th scope="col">Feature</th>
            <th scope="col">{first.name}</th>
            <th scope="col">{second.name}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, firstValue, secondValue]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{firstValue}</td>
              <td>{secondValue}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ShoppingAssistant({
  products,
  wishlist,
  categoryLabel,
  formatPrice,
  onAddToCart,
  onToggleWishlist,
  onViewProduct
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [inputFeedback, setInputFeedback] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [compareIds, setCompareIds] = useState([]);
  const [messages, setMessages] = useState(() => [createWelcomeMessage(1)]);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const toggleRef = useRef(null);
  const responseTimerRef = useRef(null);
  const typingLockRef = useRef(false);
  const messageIdRef = useRef(2);

  const nextMessageId = () => messageIdRef.current++;
  const appendAssistantMessage = (message) => {
    setMessages((current) => [...current, {
      id: nextMessageId(),
      role: "assistant",
      ...message
    }]);
  };

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [isOpen, isTyping, messages]);

  useEffect(() => () => {
    if (responseTimerRef.current) window.clearTimeout(responseTimerRef.current);
  }, []);

  const closeAssistant = () => {
    setIsOpen(false);
    window.setTimeout(() => toggleRef.current?.focus(), 0);
  };

  const sendQuestion = (questionOverride) => {
    if (typingLockRef.current) return;
    const question = String(questionOverride ?? input).trim();
    if (!question) {
      setInputFeedback("Type a question to get product help.");
      inputRef.current?.focus();
      return;
    }

    typingLockRef.current = true;
    setInput("");
    setInputFeedback("");
    setIsTyping(true);
    setMessages((current) => [...current, {
      id: nextMessageId(),
      role: "user",
      text: question
    }]);

    responseTimerRef.current = window.setTimeout(() => {
      const response = getAssistantResponse(question, products, formatPrice);
      setMessages((current) => [...current, {
        id: nextMessageId(),
        role: "assistant",
        ...response
      }]);
      setIsTyping(false);
      typingLockRef.current = false;
      responseTimerRef.current = null;
    }, 420);
  };

  const clearConversation = () => {
    if (responseTimerRef.current) window.clearTimeout(responseTimerRef.current);
    responseTimerRef.current = null;
    typingLockRef.current = false;
    setIsTyping(false);
    setInput("");
    setInputFeedback("");
    setCompareIds([]);
    setMessages([createWelcomeMessage(nextMessageId())]);
  };

  const compareProduct = (product) => {
    if (compareIds.includes(product.id)) {
      appendAssistantMessage({ text: `${product.name} is already selected. Choose another product to compare it with.` });
      return;
    }
    const nextIds = compareIds.length === 1 ? [...compareIds, product.id] : [product.id];
    if (nextIds.length === 2) {
      appendAssistantMessage({
        text: "Here is a side-by-side comparison from the current catalog.",
        comparisonIds: nextIds
      });
      setCompareIds([]);
      return;
    }
    setCompareIds(nextIds);
    appendAssistantMessage({ text: `${product.name} selected. Choose Compare on one more product to see them side by side.` });
  };

  const productsById = new Map(products.map((product) => [product.id, product]));

  return (
    <>
      {isOpen && (
        <section
          className="assistant-chat"
          id="quickcart-assistant-window"
          role="dialog"
          aria-modal="false"
          aria-labelledby="quickcart-assistant-title"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              closeAssistant();
            }
          }}
        >
          <header className="assistant-chat-header">
            <span className="assistant-avatar" aria-hidden="true">✦</span>
            <div className="assistant-heading">
              <span>QUICKCART DEMO AI</span>
              <h2 id="quickcart-assistant-title">Shopping assistant</h2>
            </div>
            <button type="button" className="assistant-header-action" onClick={clearConversation} aria-label="Clear conversation" title="Clear conversation">
              ↻
            </button>
            <button type="button" className="assistant-header-action" onClick={closeAssistant} aria-label="Close shopping assistant">
              ×
            </button>
          </header>

          <div className="assistant-demo-note">
            Catalog-powered demo · No AI model connected
          </div>

          <div className="assistant-messages" ref={listRef} role="log" aria-label="Shopping assistant conversation" aria-live="polite" aria-relevant="additions">
            {messages.map((message) => {
              const recommendations = (message.productIds || [])
                .map((id) => productsById.get(id))
                .filter(Boolean);
              const comparedProducts = (message.comparisonIds || [])
                .map((id) => productsById.get(id))
                .filter(Boolean);

              return (
                <article className={`assistant-message ${message.role}`} key={message.id}>
                  <span className="assistant-message-label">{message.role === "user" ? "You" : "QuickCart demo"}</span>
                  <p>{message.text}</p>
                  {message.suggestions && (
                    <div className="assistant-suggestions" aria-label="Suggested questions">
                      {message.suggestions.map((suggestion) => (
                        <button type="button" key={suggestion} onClick={() => sendQuestion(suggestion)} disabled={isTyping}>
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                  {recommendations.length > 0 && (
                    <div className="assistant-product-list" aria-label="Recommended products">
                      {recommendations.map((product) => (
                        <AssistantProductCard
                          key={product.id}
                          product={product}
                          categoryLabel={categoryLabel}
                          formatPrice={formatPrice}
                          isSaved={wishlist.includes(product.id)}
                          isComparing={compareIds.includes(product.id)}
                          onAddToCart={onAddToCart}
                          onToggleWishlist={onToggleWishlist}
                          onViewProduct={onViewProduct}
                          onCompare={compareProduct}
                          disabled={isTyping}
                        />
                      ))}
                    </div>
                  )}
                  {comparedProducts.length === 2 && (
                    <ProductComparison products={comparedProducts} categoryLabel={categoryLabel} formatPrice={formatPrice} />
                  )}
                </article>
              );
            })}
            {isTyping && (
              <div className="assistant-message assistant" role="status" aria-label="Assistant is typing">
                <span className="assistant-message-label">QuickCart demo</span>
                <div className="assistant-typing" aria-hidden="true"><i /><i /><i /></div>
              </div>
            )}
          </div>

          <form
            className="assistant-composer"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              sendQuestion();
            }}
          >
            <label className="sr-only" htmlFor="quickcart-assistant-input">Ask the shopping assistant</label>
            <div className="assistant-input-row">
              <input
                id="quickcart-assistant-input"
                ref={inputRef}
                type="text"
                maxLength={300}
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  setInputFeedback("");
                }}
                placeholder="Ask about products or your budget..."
                autoComplete="off"
                aria-describedby={inputFeedback ? "quickcart-assistant-feedback" : undefined}
                aria-invalid={Boolean(inputFeedback)}
                disabled={isTyping}
              />
              <button type="submit" className="assistant-send" aria-label="Send message" disabled={isTyping}>
                <span aria-hidden="true">↑</span>
              </button>
            </div>
            {inputFeedback && <span className="assistant-input-feedback" id="quickcart-assistant-feedback" role="alert">{inputFeedback}</span>}
            <span className="assistant-disclaimer">Demo advice based only on the products shown here.</span>
          </form>
        </section>
      )}

      <button
        type="button"
        ref={toggleRef}
        className={`assistant-launcher ${isOpen ? "is-open" : ""}`}
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Close demo AI shopping assistant" : "Open demo AI shopping assistant"}
        aria-expanded={isOpen}
        aria-controls={isOpen ? "quickcart-assistant-window" : undefined}
        title="Shopping assistant demo"
      >
        <span aria-hidden="true">{isOpen ? "×" : "✦"}</span>
        <span className="assistant-launcher-label">{isOpen ? "Close assistant" : "Ask QuickCart"}</span>
      </button>
    </>
  );
}
