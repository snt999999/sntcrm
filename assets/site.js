document.addEventListener("DOMContentLoaded", () => {
  let branch = new URLSearchParams(location.search).get("branch") === "tyumen" ? "tyumen" : "ekb";
  const setCity = (next, changeUrl=false) => {
    branch=next;const t=branch==="tyumen";
    document.body.dataset.branch=branch;
    document.querySelectorAll("[data-city]").forEach(b=>{const active=b.dataset.city===branch;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));});
    const numbers=t?[["+73452613244","+7 (345) 261-32-44"],["+79223962244","+7 (922) 396-22-44"]]:[["+73433612244","+7 (343) 361-22-44"],["+79126629235","+7 (912) 662-92-35"]];
    ["phone","phone2"].forEach((id,i)=>{const a=document.getElementById(id);a.href="tel:"+numbers[i][0];a.textContent=numbers[i][1];});
    document.getElementById("location").textContent=t?"Тюмень · ул. Народная, 26":"Екатеринбург · ул. Бебеля, 9";
    document.getElementById("desc").textContent=t?"Окна, фасады и офисы":"Автомобили, окна, фасады и офисы";
    const servicesSubtitle=document.getElementById("servicesSubtitle");
    if(servicesSubtitle)servicesSubtitle.textContent=t?"Тонирование и защитные плёнки для окон, витрин и фасадов":"Тонирование и защитные плёнки для автомобилей и зданий";
    document.querySelector(".messenger--phone").href="tel:"+numbers[0][0];
    if(changeUrl){const url=new URL(location.href);url.searchParams.set("branch",branch);history.replaceState(null,"",url);}
  };
  document.querySelectorAll("[data-city]").forEach(b=>b.addEventListener("click",()=>setCity(b.dataset.city,true)));
  setCity(branch);
  const form = document.getElementById("leadForm");
  const note = document.getElementById("formNote");
  const submitBtn = document.getElementById("leadSubmitBtn");
  const startedAt = document.getElementById("formStartedAt");

  if (startedAt) startedAt.value = String(Date.now());

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      const originalText = submitBtn ? submitBtn.textContent : "";

      setFormState(true, "Отправляем заявку...");

      try {
        const response = await fetch("/create-public-lead?branch="+branch, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok || !result.ok) {
          throw new Error(result.error || "Заявку не удалось отправить");
        }

        if (note) {
          note.textContent = "Заявка отправлена. Мы свяжемся с вами в ближайшее время.";
          note.classList.remove("is-error");
          note.classList.add("is-success");
        }

        form.reset();
        if (startedAt) startedAt.value = String(Date.now());
      } catch (error) {
        if (note) {
          note.textContent = "Не удалось отправить заявку. Попробуйте ещё раз или свяжитесь с нами по телефону.";
          note.classList.remove("is-success");
          note.classList.add("is-error");
        }
        await copyLeadText(data);
        highlightMessengers();
      } finally {
        setFormState(false, originalText || "Отправить заявку");
      }
    });
  }


  function setFormState(isLoading, text) {
    if (!submitBtn) return;
    submitBtn.disabled = isLoading;
    submitBtn.textContent = text;
  }

  async function copyLeadText(data) {
    const text = [
      "Здравствуйте! Хочу оставить заявку в СОЛНЦАНЕТ.",
      "",
      "Имя: " + (data.name || ""),
      "Телефон: " + (data.phone || ""),
      "Компания: " + (data.companyName || ""),
      "Услуга: " + (data.service || ""),
      "Дата: " + (data.preferredDate || ""),
      "Время: " + (data.preferredTime || ""),
      "Адрес: " + (data.address || ""),
      "Информация об объекте: " + (data.objectInfo || ""),
      "Комментарий: " + (data.comment || data.task || "")
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      // Если браузер запретил буфер, просто оставляем сообщение с кнопками связи.
    }
  }

  function highlightMessengers() {
    const choice = document.getElementById("messengerChoice");
    if (!choice) return;
    choice.scrollIntoView({ behavior: "smooth", block: "center" });
    choice.classList.add("contact-choice--highlight");
    setTimeout(() => choice.classList.remove("contact-choice--highlight"), 1800);
  }
});
