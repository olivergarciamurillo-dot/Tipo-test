const theoryInput = document.getElementById("theory-files");
const examInput = document.getElementById("exam-files");
const theoryList = document.getElementById("theory-list");
const examList = document.getElementById("exam-list");
const theoryPreview = document.getElementById("theory-preview");
const examPreview = document.getElementById("exam-preview");
const readiness = document.getElementById("readiness");
const countInput = document.getElementById("question-count");
const countValue = document.getElementById("question-count-value");
const generateButton = document.getElementById("generate-test");
const reviewButton = document.getElementById("review-test");
const questionsContainer = document.getElementById("questions");
const summary = document.getElementById("test-summary");
const results = document.getElementById("results");
const scoreText = document.getElementById("score");
const feedback = document.getElementById("feedback");

const questionBank = {
  facil: [
    {
      text: "¿Cuál es el objetivo principal de un resumen ejecutivo en un informe académico?",
      options: [
        "Presentar las conclusiones clave de forma breve.",
        "Incluir todas las referencias bibliográficas.",
        "Mostrar las preguntas del examen.",
        "Describir únicamente el índice del documento.",
      ],
      answer: 0,
    },
    {
      text: "¿Qué tipo de documento es ideal para explicar conceptos introductorios?",
      options: [
        "Apuntes de teoría detallados.",
        "Exámenes sin respuestas.",
        "Listas de asistencia.",
        "Horarios administrativos.",
      ],
      answer: 0,
    },
    {
      text: "Una pregunta tipo test debe incluir:",
      options: [
        "Una única respuesta correcta claramente identificable.",
        "Varias respuestas correctas sin indicar.",
        "Solo texto sin opciones.",
        "Una referencia sin contexto.",
      ],
      answer: 0,
    },
  ],
  medio: [
    {
      text: "¿Qué estrategia mejora la calidad de un banco de preguntas?",
      options: [
        "Analizar exámenes previos y detectar patrones.",
        "Eliminar todas las preguntas repetidas.",
        "Reducir la variedad temática.",
        "Evitar revisar las respuestas.",
      ],
      answer: 0,
    },
    {
      text: "Para un test de nivel medio se recomienda:",
      options: [
        "Combinar teoría con ejercicios aplicados.",
        "Usar solo definiciones simples.",
        "Evitar conceptos clave.",
        "Reducir el tiempo por pregunta al mínimo.",
      ],
      answer: 0,
    },
    {
      text: "¿Qué información es útil al subir un examen anterior?",
      options: [
        "Año, asignatura y temas evaluados.",
        "Solo el nombre del profesor.",
        "La hora exacta del examen.",
        "El aula donde se realizó.",
      ],
      answer: 0,
    },
  ],
  examen: [
    {
      text: "¿Qué indicador refleja mejor el nivel real de examen?",
      options: [
        "Tiempo limitado con preguntas integradoras.",
        "Preguntas sin límite de tiempo.",
        "Solo teoría básica.",
        "Ejercicios sin corrección.",
      ],
      answer: 0,
    },
    {
      text: "¿Cómo se logra un test similar al de un examen oficial?",
      options: [
        "Usando exámenes de años anteriores y ajustando la dificultad.",
        "Eliminando todas las preguntas complejas.",
        "Limitando las opciones a dos.",
        "Usando solo preguntas de repaso.",
      ],
      answer: 0,
    },
    {
      text: "Una pregunta de nivel examen debería:",
      options: [
        "Relacionar varios temas del temario.",
        "Tratar un único concepto muy básico.",
        "Ser siempre verdadero o falso.",
        "Tener pistas evidentes.",
      ],
      answer: 0,
    },
  ],
};

const formatSize = (size) => `${(size / 1024).toFixed(1)} KB`;

const summarizeFiles = (files) => {
  if (!files.length) {
    return "Aún no has añadido documentos.";
  }

  const names = [...files].slice(0, 3).map((file) => file.name);
  const extra = files.length > 3 ? ` +${files.length - 3} más` : "";
  return `${files.length} archivo(s): ${names.join(", ")}${extra}`;
};

const updateReadiness = () => {
  const theoryFiles = theoryInput.files;
  const examFiles = examInput.files;

  theoryPreview.textContent = summarizeFiles(theoryFiles);
  examPreview.textContent = summarizeFiles(examFiles);

  if (theoryFiles.length && examFiles.length) {
    readiness.textContent = "Listo para generar tests con teoría y exámenes reales.";
  } else if (theoryFiles.length) {
    readiness.textContent =
      "Añade exámenes previos para mejorar el estilo de las preguntas.";
  } else if (examFiles.length) {
    readiness.textContent =
      "Añade PDFs de teoría para contextualizar las preguntas.";
  } else {
    readiness.textContent = "Sube documentos para activar la preview.";
  }
};

const renderFileList = (files, container) => {
  container.innerHTML = "";
  if (!files.length) {
    container.innerHTML = "<li>Aún no hay archivos cargados.</li>";
    return;
  }

  [...files].forEach((file) => {
    const listItem = document.createElement("li");
    listItem.textContent = `${file.name} · ${formatSize(file.size)}`;
    container.appendChild(listItem);
  });
};

const getLevel = () =>
  document.querySelector("input[name='level']:checked").value;

const shuffle = (array) => {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const renderQuestions = (questions) => {
  questionsContainer.innerHTML = "";
  results.hidden = true;
  feedback.innerHTML = "";

  questions.forEach((question, index) => {
    const card = document.createElement("div");
    card.className = "question-card";

    const title = document.createElement("h4");
    title.textContent = `Pregunta ${index + 1}. ${question.text}`;
    card.appendChild(title);

    const options = document.createElement("div");
    options.className = "options";

    question.options.forEach((option, optionIndex) => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = `question-${index}`;
      input.value = optionIndex;

      label.appendChild(input);
      label.append(option);
      options.appendChild(label);
    });

    card.appendChild(options);
    questionsContainer.appendChild(card);
  });

  reviewButton.disabled = questions.length === 0;
};

const buildTest = () => {
  const level = getLevel();
  const total = Number.parseInt(countInput.value, 10);
  const availableQuestions = questionBank[level];
  const questionSet = shuffle(availableQuestions).slice(0, total);

  summary.textContent = `Test generado · Nivel ${level} · ${questionSet.length} preguntas.`;
  renderQuestions(questionSet);

  reviewButton.onclick = () => {
    let correct = 0;
    feedback.innerHTML = "";

    questionSet.forEach((question, index) => {
      const selected = document.querySelector(
        `input[name='question-${index}']:checked`
      );
      const selectedIndex = selected ? Number.parseInt(selected.value, 10) : -1;
      const isCorrect = selectedIndex === question.answer;

      if (isCorrect) {
        correct += 1;
      }

      const feedbackItem = document.createElement("div");
      feedbackItem.className = "feedback-item";
      feedbackItem.innerHTML = `
        <strong>Pregunta ${index + 1}:</strong>
        ${isCorrect ? "Correcta" : "Incorrecta"} · Respuesta correcta: ${
        question.options[question.answer]
      }
      `;
      feedback.appendChild(feedbackItem);
    });

    results.hidden = false;
    scoreText.textContent = `Tu puntuación: ${correct} de ${questionSet.length}.`;
  };
};

countInput.addEventListener("input", (event) => {
  countValue.textContent = event.target.value;
});

[theoryInput, examInput].forEach((input) => {
  input.addEventListener("change", (event) => {
    const target = event.target;
    const list = target.id === "theory-files" ? theoryList : examList;
    renderFileList(target.files, list);
    updateReadiness();
  });
});

generateButton.addEventListener("click", buildTest);

renderFileList([], theoryList);
renderFileList([], examList);
updateReadiness();
