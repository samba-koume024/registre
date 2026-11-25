// =====================================
// FONCTIONS DU BUREAU : LISTE DE CHOIX
// =====================================
(function () {
    const select = document.getElementById("bureau-fonction");
    const zone = document.getElementById("liste-fonctions-disponibles");
    if (!select || !zone) return;

    const esc = t => String(t ?? "").replace(/[&<>"']/g, c =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    async function api(url, methode = "GET", corps) {
        const options = { method: methode, headers: {} };
        if (corps) {
            options.headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(corps);
        }
        const reponse = await fetch(url, options);
        const res = await reponse.json().catch(() => ({}));
        if (!reponse.ok) throw new Error(res.message || "Une erreur est survenue.");
        return res;
    }

    function remplirChoix(fonctions) {
        const courante = select.value;
        select.innerHTML = '<option value="">Choisir une fonction</option>' +
            fonctions.map(f => `<option value="${esc(f.nom)}">${esc(f.nom)}</option>`).join("");
        if (fonctions.some(f => f.nom === courante)) select.value = courante;
    }

    function dessiner(fonctions) {
        zone.innerHTML = fonctions.length ? `<div class="table-container"><table>
            <thead><tr><th>Fonction</th><th>Attribuée à</th><th></th></tr></thead>
            <tbody>${fonctions.map(f => `<tr>
                <td><strong>${esc(f.nom)}</strong></td>
                <td>${f.nb_membres ? f.nb_membres + " membre(s)" : "—"}</td>
                <td>${f.dans_liste && !f.nb_membres
                    ? `<button type="button" class="fb-gerer" data-retirer="${esc(f.nom)}">Retirer de la liste</button>`
                    : (f.nb_membres ? "<small>En cours d'utilisation</small>" : "")}</td>
            </tr>`).join("")}</tbody></table></div>`
            : "<p>Aucune fonction dans la liste. Ajoutez-en ci-dessous.</p>";

        zone.querySelectorAll("[data-retirer]").forEach(b => b.onclick = async () => {
            if (!confirm(`Retirer « ${b.dataset.retirer} » de la liste des choix ?`)) return;
            try {
                await api(`/api/fonctions-liste/${encodeURIComponent(b.dataset.retirer)}`, "DELETE");
            } catch (e) { alert(e.message); }
            charger();
        });
    }

    async function charger() {
        try {
            const d = await api("/api/fonctions-liste");
            remplirChoix(d.fonctions);
            dessiner(d.fonctions);
        } catch (e) {
            zone.textContent = e.message;
            select.innerHTML = '<option value="">Liste des fonctions indisponible</option>';
        }
    }

    const ajouter = document.getElementById("ajouter-fonction-liste");
    const champ = document.getElementById("nouvelle-fonction-liste");
    if (ajouter && champ) {
        ajouter.onclick = async () => {
            const nom = champ.value.trim();
            if (!nom) return alert("Saisissez le nom de la fonction.");
            try {
                await api("/api/fonctions-liste", "POST", { nom });
                champ.value = "";
            } catch (e) { alert(e.message); }
            charger();
        };
    }

    const lien = document.querySelector('.nav-link[href="#gestion-bureau"]');
    if (lien) lien.addEventListener("click", charger);
    charger();
})();
