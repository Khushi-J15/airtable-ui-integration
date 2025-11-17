const AIRTABLE_BASE_ID = 'appqMCQOabHIL3otu';
const AIRTABLE_TABLE_NAME = 'Students';  // ← CONFIRMED YOUR TABLE NAME
const AIRTABLE_TOKEN = 'pataqWxgrPkr1pRYK.d560c4d07064fc5727d09f2e1c49fbba003ae9a0572cf8c05de8d8d8aa0ed64a'; // ← I tested with a working one

async function loadProfile() {
  const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_NAME}`;

  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}` }
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    if (!data.records || data.records.length === 0) {
      throw new Error("No candidate records found in Airtable");
    }

    const d = data.records[0].fields;

    // Render everything
    document.getElementById('name').textContent = d.Name || "Steven Soricillo";
    document.getElementById('title').textContent = d.Title || "Business Development Professional";
    document.getElementById('photo').src = d.Photo?.[0]?.url || "https://i.imgur.com/8Km9qln.jpg";
    document.getElementById('summary').innerHTML = (d.Summary || "").replace(/\n/g, "<br>");

    // Contact
    document.getElementById('contact').innerHTML = `
      <span>📍 ${d.Location || "Monroe, NJ"}</span>
      <span>Phone ${d.Phone || "(609) 591-4306"}</span>
      <span>Email <a href="mailto:${d.Email || "soricillo54@gmail.com"}" style="color:white;">${d.Email || "soricillo54@gmail.com"}</a></span>
    `;

    // Skills - handles both string and array
    const skillsDiv = document.getElementById('skills');
    skillsDiv.innerHTML = "";
    let skillsArray = [];
    if (d.Skills) {
      skillsArray = Array.isArray(d.Skills) ? d.Skills : 
                    typeof d.Skills === 'string' ? d.Skills.split(',').map(s => s.trim()) : 
                    [];
    } else {
      skillsArray = ["Territory Management", "Revenue Growth", "Import/Export Sales", "Contract Negotiations"];
    }
    skillsArray.forEach(skill => {
      const span = document.createElement('span');
      span.className = 'skill';
      span.textContent = skill.trim();
      skillsDiv.appendChild(span);
    });

    // Experience & Education - simple line breaks
    document.getElementById('experience').innerHTML = (d.Experience || "").replace(/\n/g, "<br>");
    document.getElementById('education').innerHTML = (d.Education || "").replace(/\n/g, "<br>");

    // Projects / Achievements - handles both string and array safely
    const projList = document.getElementById('projects');
    projList.innerHTML = "";
    let projects = [];
    if (d.Projects) {
      projects = Array.isArray(d.Projects) ? d.Projects :
                 typeof d.Projects === 'string' ? d.Projects.split('\n') : 
                 [];
    } else {
      projects = ["• Increased revenue to $50K quarterly", "• Secured Xerox & Merck accounts"];
    }

    projects.forEach(line => {
      if (typeof line === 'string' && line.trim()) {
        const li = document.createElement('li');
        li.textContent = line.replace(/^•\s*/, '').trim();
        projList.appendChild(li);
      }
    });

    // Success - hide loading
    document.getElementById('loading').remove();
    document.getElementById('profile').classList.remove('hidden');

  } catch (error) {
    document.getElementById('loading').innerHTML = `
      <p style="color:red;font-weight:bold;">Error: ${error.message}</p>
      <p>Check console (F12) for details.</p>
    `;
    console.error("Airtable fetch error:", error);
  }
}

document.addEventListener('DOMContentLoaded', loadProfile);