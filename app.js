const STORAGE_KEY = "data_pasien_dom_v1";

let patients = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
  {
    id: crypto.randomUUID(),
    name: "Budi Santoso",
    age: 34,
    complaint: "Demam dan batuk 2 hari",
    status: "Menunggu",
  },
];

function savePatients() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
}

// Membuat elemen formulir input data pasien secara dinamis dengan DOM
function buildPatientForm() {
  const container = document.getElementById("formContainer");
  const form = document.createElement("form");
  form.id = "patientForm";

  const fields = [
    { name: "name", label: "Nama Lengkap", type: "text", required: true, placeholder: "Contoh: Siti Aminah" },
    { name: "age", label: "Umur (tahun)", type: "number", required: true, placeholder: "Contoh: 28" },
    { name: "status", label: "Status Kunjungan", type: "select", options: ["Menunggu", "Selesai Diperiksa"] },
    { name: "complaint", label: "Keluhan Utama", type: "textarea", required: true, placeholder: "Tuliskan keluhan pasien..." },
  ];

  fields.forEach((field) => {
    const group = document.createElement("div");
    group.className = "form-group";

    const label = document.createElement("label");
    label.htmlFor = field.name;
    label.textContent = field.label;

    let input;
    if (field.type === "select") {
      input = document.createElement("select");
      field.options.forEach((opt) => {
        const option = document.createElement("option");
        option.value = opt;
        option.textContent = opt;
        input.appendChild(option);
      });
    } else if (field.type === "textarea") {
      input = document.createElement("textarea");
      input.rows = 3;
      input.placeholder = field.placeholder || "";
    } else {
      input = document.createElement("input");
      input.type = field.type;
      input.placeholder = field.placeholder || "";
      if (field.type === "number") input.min = "0";
    }

    input.id = field.name;
    input.name = field.name;
    if (field.required) input.required = true;

    group.append(label, input);
    form.appendChild(group);
  });

  const submitBtn = document.createElement("button");
  submitBtn.type = "submit";
  submitBtn.className = "btn-primary";
  submitBtn.textContent = "Tambah Pasien";
  form.appendChild(submitBtn);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(form);

    const newPatient = {
      id: crypto.randomUUID(),
      name: String(formData.get("name")).trim(),
      age: Number(formData.get("age")),
      status: String(formData.get("status")),
      complaint: String(formData.get("complaint")).trim(),
    };

    patients.unshift(newPatient);
    savePatients();
    renderAll();
    form.reset();
  });

  container.appendChild(form);
}

function updateStats() {
  document.getElementById("totalPatients").textContent = patients.length;
  document.getElementById("waitingPatients").textContent =
    patients.filter((p) => p.status === "Menunggu").length;
  document.getElementById("donePatients").textContent =
    patients.filter((p) => p.status === "Selesai Diperiksa").length;
}

function renderPatients(keyword = "") {
  const listEl = document.getElementById("patientList");
  listEl.innerHTML = "";

  const q = keyword.trim().toLowerCase();
  const filtered = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.complaint.toLowerCase().includes(q)
  );

  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.className = "patient-meta";
    empty.textContent = "Belum ada data pasien yang cocok.";
    listEl.appendChild(empty);
    return;
  }

  filtered.forEach((patient) => {
    const item = document.createElement("div");
    item.className = "patient-item";

    const info = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = `${patient.name} (${patient.age} th) — ${patient.status}`;

    const meta = document.createElement("div");
    meta.className = "patient-meta";
    meta.textContent = `Keluhan: ${patient.complaint}`;
    info.append(title, meta);

    const actions = document.createElement("div");
    actions.className = "actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.className = "btn-status";
    toggleBtn.textContent =
      patient.status === "Menunggu" ? "Tandai Selesai" : "Kembalikan";
    toggleBtn.addEventListener("click", () => {
      patient.status =
        patient.status === "Menunggu" ? "Selesai Diperiksa" : "Menunggu";
      savePatients();
      renderAll();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "Hapus";
    deleteBtn.addEventListener("click", () => {
      patients = patients.filter((p) => p.id !== patient.id);
      savePatients();
      renderAll();
    });

    actions.append(toggleBtn, deleteBtn);
    item.append(info, actions);
    listEl.appendChild(item);
  });
}

function renderAll() {
  const keyword = document.getElementById("searchInput").value;
  updateStats();
  renderPatients(keyword);
}

document.getElementById("searchInput").addEventListener("input", renderAll);

buildPatientForm();
renderAll();
