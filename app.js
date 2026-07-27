const truthRows = [
  { firstProposition: true, secondProposition: true },
  { firstProposition: true, secondProposition: false },
  { firstProposition: false, secondProposition: true },
  { firstProposition: false, secondProposition: false },
];

const formulaDefinitions = {
  negation: {
    expression: "¬p",
    variables: ["p"],
    evaluate: ({ firstProposition }) => !firstProposition,
  },
  conjunction: {
    expression: "p ∧ q",
    variables: ["p", "q"],
    evaluate: ({ firstProposition, secondProposition }) => firstProposition && secondProposition,
  },
  disjunction: {
    expression: "p ∨ q",
    variables: ["p", "q"],
    evaluate: ({ firstProposition, secondProposition }) => firstProposition || secondProposition,
  },
  conditional: {
    expression: "p → q",
    variables: ["p", "q"],
    evaluate: ({ firstProposition, secondProposition }) => !firstProposition || secondProposition,
  },
  biconditional: {
    expression: "p ↔ q",
    variables: ["p", "q"],
    evaluate: ({ firstProposition, secondProposition }) => firstProposition === secondProposition,
  },
  tautology: {
    expression: "(p ∧ q) → p",
    variables: ["p", "q"],
    evaluate: ({ firstProposition, secondProposition }) => !(firstProposition && secondProposition) || firstProposition,
  },
};

const completedActivities = new Set();
const activityTotal = 10;

const truthFormulaSelect = document.querySelector("#truth-formula-select");
const truthTableHeader = document.querySelector("#truth-table-header");
const truthTableBody = document.querySelector("#truth-table-body");
const activeFormula = document.querySelector("#active-formula");
const progressCount = document.querySelector("#progress-count");
const progressTotal = document.querySelector("#progress-total");

function truthValue(value) {
  return value ? "V" : "F";
}

function tableRowsFor(formulaDefinition) {
  if (formulaDefinition.variables.length === 1) {
    return truthRows.filter(({ secondProposition }) => secondProposition);
  }

  return truthRows;
}

function variableValue(truthRow, variableName) {
  return variableName === "p" ? truthRow.firstProposition : truthRow.secondProposition;
}

function feedback(elementId, state, message) {
  const feedbackElement = document.querySelector(`#${elementId}`);
  feedbackElement.textContent = message;
  feedbackElement.classList.remove("is-success", "is-error");

  if (state) {
    feedbackElement.classList.add(`is-${state}`);
  }
}

function markActivityComplete(activityName) {
  completedActivities.add(activityName);
  progressCount.textContent = completedActivities.size;
  progressTotal.textContent = activityTotal;

  document
    .querySelector(`[data-progress-activity="${activityName}"]`)
    ?.classList.add("is-complete");
}

function renderTruthTable() {
  const selectedFormula = formulaDefinitions[truthFormulaSelect.value];
  const tableRows = tableRowsFor(selectedFormula);

  activeFormula.textContent = selectedFormula.expression;
  truthTableHeader.innerHTML = [
    "<th scope=\"col\">Fila</th>",
    ...selectedFormula.variables.map((variableName) => `<th scope="col">${variableName}</th>`),
    `<th scope="col">${selectedFormula.expression}</th>`,
  ].join("");

  truthTableBody.innerHTML = tableRows
    .map((truthRow, rowIndex) => {
      const expectedValue = truthValue(selectedFormula.evaluate(truthRow));
      const variableCells = selectedFormula.variables
        .map((variableName) => `<td>${truthValue(variableValue(truthRow, variableName))}</td>`)
        .join("");

      return `
        <tr>
          <th scope="row">${rowIndex + 1}</th>
          ${variableCells}
          <td>
            <label class="visually-hidden" for="truth-answer-${rowIndex}">Valor de la fila ${rowIndex + 1}</label>
            <select id="truth-answer-${rowIndex}" data-truth-answer data-expected-value="${expectedValue}">
              <option value="">—</option>
              <option value="V">V</option>
              <option value="F">F</option>
            </select>
          </td>
        </tr>
      `;
    })
    .join("");

  feedback("truth-feedback", "", "");
}

function checkConnectorChallenge() {
  const connectorAnswers = [...document.querySelectorAll("[data-connector-answer]")];
  const unansweredQuestion = connectorAnswers.some((selectElement) => !selectElement.value);

  if (unansweredQuestion) {
    feedback("connector-feedback", "error", "Completa las cuatro traducciones antes de revisar.");
    return;
  }

  const correctAnswers = connectorAnswers.filter(
    (selectElement) => selectElement.value === selectElement.dataset.connectorAnswer,
  ).length;

  if (correctAnswers === connectorAnswers.length) {
    feedback("connector-feedback", "success", "¡Excelente! Identificaste cómo cada expresión cotidiana se transforma en un conector.");
    markActivityComplete("connectors");
    return;
  }

  feedback(
    "connector-feedback",
    "error",
    `Tienes ${correctAnswers} de ${connectorAnswers.length} correctas. Busca palabras guía: “no”, “y”, “si… entonces” y “si y solo si”.`,
  );
}

function checkSymbolization() {
  const selectedAnswer = document.querySelector("#symbolization-answer").value;

  if (!selectedAnswer) {
    feedback("symbolization-feedback", "error", "Elige una fórmula para poder compararla con el enunciado.");
    return;
  }

  if (selectedAnswer === "¬p ∧ q") {
    feedback("symbolization-feedback", "success", "Correcto: “no llueve” es ¬p y “hace frío” es q; la palabra “y” las une con ∧.");
    markActivityComplete("symbolization");
    return;
  }

  feedback("symbolization-feedback", "error", "Vuelve a separar el enunciado: primero niega p, después conserva q y finalmente únelos con ∧.");
}

function checkTruthTable() {
  const truthAnswers = [...document.querySelectorAll("[data-truth-answer]")];
  const missingAnswer = truthAnswers.some((selectElement) => !selectElement.value);

  if (missingAnswer) {
    feedback("truth-feedback", "error", "Aún hay filas sin responder. Asigna V o F en cada una.");
    return;
  }

  const correctAnswers = truthAnswers.filter(
    (selectElement) => selectElement.value === selectElement.dataset.expectedValue,
  ).length;

  if (correctAnswers === truthAnswers.length) {
    feedback("truth-feedback", "success", "¡Tabla correcta! Ya comprobaste todos los casos posibles de esta fórmula.");
    markActivityComplete("truth-table");
    return;
  }

  feedback(
    "truth-feedback",
    "error",
    `Hay ${correctAnswers} de ${truthAnswers.length} filas correctas. Revisa la regla del conector y prueba fila por fila.`,
  );
}

function checkClassification() {
  const classificationAnswers = [...document.querySelectorAll("[data-classification-answer]")];
  const missingAnswer = classificationAnswers.some((selectElement) => !selectElement.value);

  if (missingAnswer) {
    feedback("classification-feedback", "error", "Clasifica las tres fórmulas antes de revisar.");
    return;
  }

  const correctAnswers = classificationAnswers.filter(
    (selectElement) => selectElement.value === selectElement.dataset.classificationAnswer,
  ).length;

  if (correctAnswers === classificationAnswers.length) {
    feedback("classification-feedback", "success", "¡Muy bien! La primera nunca falla, la segunda nunca se cumple y el condicional depende de sus valores.");
    markActivityComplete("classification");
    return;
  }

  feedback("classification-feedback", "error", `Tienes ${correctAnswers} de 3 correctas. Imagina una tabla de verdad: ¿hay solo V, solo F o ambos valores?`);
}

function checkValidity() {
  const validityAnswer = document.querySelector("#validity-answer").value;
  const ruleAnswer = document.querySelector("#validity-rule").value;

  if (!validityAnswer || !ruleAnswer) {
    feedback("validity-feedback", "error", "Indica tanto el veredicto como la regla que lo justifica.");
    return;
  }

  if (validityAnswer === "valid" && ruleAnswer === "modus-ponens") {
    feedback("validity-feedback", "success", "Correcto. Con p → q y p, q se sigue necesariamente: es Modus Ponens.");
    markActivityComplete("validity");
    return;
  }

  feedback("validity-feedback", "error", "Observa la forma: se afirma el antecedente p y luego se concluye el consecuente q. Esa pauta es Modus Ponens.");
}

function checkProof() {
  const firstFormula = document.querySelector("#proof-first-formula").value;
  const firstRule = document.querySelector("#proof-first-rule").value;
  const secondFormula = document.querySelector("#proof-second-formula").value;
  const secondRule = document.querySelector("#proof-second-rule").value;

  if (!firstFormula || !firstRule || !secondFormula || !secondRule) {
    feedback("proof-feedback", "error", "Completa las fórmulas y las reglas de las dos líneas.");
    return;
  }

  const firstLineIsCorrect = firstFormula === "p" && firstRule === "simplification";
  const secondLineIsCorrect = secondFormula === "r" && secondRule === "modus-ponens";

  if (firstLineIsCorrect && secondLineIsCorrect) {
    feedback("proof-feedback", "success", "¡Demostración lograda! De p ∧ q extraes p; junto con p → r obtienes r por Modus Ponens.");
    markActivityComplete("proof");
    return;
  }

  feedback("proof-feedback", "error", "Pista: de una conjunción puedes extraer p. Después combina p con p → r para concluir r.");
}

function checkInferenceRules() {
  const inferenceAnswers = [...document.querySelectorAll("[data-inference-answer]")];
  const missingAnswer = inferenceAnswers.some((selectElement) => !selectElement.value);

  if (missingAnswer) {
    feedback("inference-rules-feedback", "error", "Selecciona una regla para cada patrón antes de revisar.");
    return;
  }

  const correctAnswers = inferenceAnswers.filter(
    (selectElement) => selectElement.value === selectElement.dataset.inferenceAnswer,
  ).length;

  if (correctAnswers === inferenceAnswers.length) {
    feedback("inference-rules-feedback", "success", "¡Excelente! Reconociste la forma: niega el consecuente, descarta una disyunción o une dos premisas según corresponda.");
    markActivityComplete("rules");
    return;
  }

  feedback("inference-rules-feedback", "error", `Tienes ${correctAnswers} de ${inferenceAnswers.length} correctas. Mira qué conector aparece en las premisas y qué cambia en la conclusión.`);
}

function checkFallacies() {
  const fallacyAnswers = [...document.querySelectorAll("[data-fallacy-answer]")];
  const missingAnswer = fallacyAnswers.some((selectElement) => !selectElement.value);

  if (missingAnswer) {
    feedback("fallacy-feedback", "error", "Identifica la falacia en los tres casos antes de revisar.");
    return;
  }

  const correctAnswers = fallacyAnswers.filter(
    (selectElement) => selectElement.value === selectElement.dataset.fallacyAnswer,
  ).length;

  if (correctAnswers === fallacyAnswers.length) {
    feedback("fallacy-feedback", "success", "¡Correcto! Atacar a una persona, confundir una coincidencia con una causa y ocultar alternativas no justifican una conclusión.");
    markActivityComplete("fallacies");
    return;
  }

  feedback("fallacy-feedback", "error", `Tienes ${correctAnswers} de ${fallacyAnswers.length} correctas. Pregunta si se ataca una idea, si hay evidencia causal o si faltan alternativas.`);
}

function checkSyllogisms() {
  const propositionAnswer = document.querySelector("#syllogism-proposition-answer").value;
  const moodAnswer = document.querySelector("#syllogism-mood-answer").value;
  const validityAnswer = document.querySelector("#syllogism-validity-answer").value;

  if (!propositionAnswer || !moodAnswer || !validityAnswer) {
    feedback("syllogism-feedback", "error", "Completa la forma categórica, el modo y el veredicto.");
    return;
  }

  const syllogismIsCorrect = propositionAnswer === "e" && moodAnswer === "aaa-1" && validityAnswer === "valid";

  if (syllogismIsCorrect) {
    feedback("syllogism-feedback", "success", "¡Muy bien! “Ningún S es P” es E y el ejemplo es Barbara (AAA-1): el término medio conecta correctamente perro, mamífero y animal.");
    markActivityComplete("syllogisms");
    return;
  }

  feedback("syllogism-feedback", "error", "Pista: “Ningún” forma una universal negativa. Las tres premisas del ejemplo son universales afirmativas y el término medio es “mamífero”.");
}

function checkQuantifiers() {
  const universalAnswer = document.querySelector("#quantifier-universal-answer").value;
  const existentialAnswer = document.querySelector("#quantifier-existential-answer").value;
  const ruleAnswer = document.querySelector("#quantifier-rule-answer").value;

  if (!universalAnswer || !existentialAnswer || !ruleAnswer) {
    feedback("quantifier-feedback", "error", "Completa las dos traducciones y selecciona la regla de derivación.");
    return;
  }

  const quantifiersAreCorrect =
    universalAnswer === "forall-conditional" &&
    existentialAnswer === "exists-and-not" &&
    ruleAnswer === "universal-instantiation";

  if (quantifiersAreCorrect) {
    feedback("quantifier-feedback", "success", "¡Exacto! ∀ expresa todos, ∃ garantiza al menos un caso y la instanciación universal permite pasar de todos a un individuo concreto.");
    markActivityComplete("quantifiers");
    return;
  }

  feedback("quantifier-feedback", "error", "Pista: “todo” suele requerir ∀ y una implicación; “existe alguien que… y no…” requiere ∃, ∧ y ¬.");
}

truthFormulaSelect.addEventListener("change", renderTruthTable);
document.querySelector("#check-connectors").addEventListener("click", checkConnectorChallenge);
document.querySelector("#check-symbolization").addEventListener("click", checkSymbolization);
document.querySelector("#check-truth-table").addEventListener("click", checkTruthTable);
document.querySelector("#check-classification").addEventListener("click", checkClassification);
document.querySelector("#check-validity").addEventListener("click", checkValidity);
document.querySelector("#check-proof").addEventListener("click", checkProof);
document.querySelector("#check-inference-rules").addEventListener("click", checkInferenceRules);
document.querySelector("#check-fallacies").addEventListener("click", checkFallacies);
document.querySelector("#check-syllogisms").addEventListener("click", checkSyllogisms);
document.querySelector("#check-quantifiers").addEventListener("click", checkQuantifiers);

renderTruthTable();
