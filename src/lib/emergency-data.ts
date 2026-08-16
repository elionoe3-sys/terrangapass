import senegalSante from "@/data/emergency/senegal-sante.json";
import senegalPolice from "@/data/emergency/senegal-police.json";
import senegalUrgences from "@/data/emergency/senegal-urgences.json";
import gambieSante from "@/data/emergency/gambie-sante.json";
import gambiePolice from "@/data/emergency/gambie-police.json";
import gambieUrgences from "@/data/emergency/gambie-urgences.json";

/*
 * Couche de données "Assistance — Police & Santé".
 *
 * Source : jeux de données démo compilés par recherche web (voir champ
 * `note` de chaque fichier JSON dans src/data/emergency/). Beaucoup
 * d'adresses/numéros sont marqués "à préciser" — c'est volontaire, ce
 * sont des emplacements réservés pour la vraie donnée à intégrer avant
 * mise en production.
 */

export type CountryCode = "SN" | "GM";

export interface Country {
  code: CountryCode;
  name: string;
}

export const COUNTRIES: Country[] = [
  { code: "SN", name: "Sénégal" },
  { code: "GM", name: "Gambie" },
];

export interface NationalNumber {
  service: string;
  numero: string;
  description?: string;
  group?: string;
}

export interface Contact {
  nom: string;
  adresse?: string;
  telephone?: string;
  telephoneAlt?: string;
  note?: string;
  aVerifier?: boolean;
}

export interface HealthFacility extends Contact {
  type: "hopital" | "clinique" | "dentiste" | "medecin_generaliste" | string;
}

export interface CityEmergencyData {
  city: string;
  police: {
    commissariats: Contact[];
    immigration?: Contact;
    hygiene?: Contact;
  };
  sante: {
    etablissements: HealthFacility[];
    pharmacies: Contact[];
  };
  urgencesContacts: Contact[];
}

export function getCitiesForCountry(country: CountryCode): string[] {
  const set = new Set<string>();
  if (country === "SN") {
    senegalSante.villes.forEach((v) => set.add(v.ville));
    senegalPolice.villes.forEach((v) => set.add(v.ville));
    senegalUrgences.urgences_medicales_par_ville.forEach((v) => set.add(v.ville));
  } else {
    gambieSante.villes.forEach((v) => set.add(v.ville));
    gambiePolice.villes.forEach((v) => set.add(v.ville));
    gambieUrgences.urgences_medicales_par_ville.forEach((v) => set.add(v.ville));
  }
  return Array.from(set);
}

export function getNationalNumbers(country: CountryCode): {
  primary: NationalNumber[];
  secondary: NationalNumber[];
  note?: string;
} {
  if (country === "SN") {
    return {
      primary: senegalUrgences.numeros_courts_nationaux.map((n) => ({ ...n, group: "Numéros courts" })),
      secondary: senegalUrgences.numeros_specialises_nationaux.map((n) => ({
        ...n,
        group: "Numéros spécialisés",
      })),
    };
  }
  return {
    primary: gambieUrgences.numeros_courts_nationaux.jeu_1_sources_recentes.map((n) => ({
      ...n,
      group: "Numéros courts (récents)",
    })),
    secondary: [
      ...gambieUrgences.numeros_courts_nationaux.jeu_2_sources_plus_anciennes.map((n) => ({
        ...n,
        group: "Anciens numéros (encore parfois en usage)",
      })),
      {
        service: "Ambulance gratuite (Kanifing)",
        numero: `${gambieUrgences.service_ambulance_gratuit.numero_comium} / ${gambieUrgences.service_ambulance_gratuit.numero_autres_operateurs}`,
        description: `Zone : ${gambieUrgences.service_ambulance_gratuit.zone_couverte}`,
        group: "Service dédié",
      },
    ],
    note: gambieUrgences.numeros_courts_nationaux.note_importante,
  };
}

function findSenegalCity<T extends { ville: string }>(list: T[], city: string) {
  return list.find((v) => v.ville === city);
}

export function getCityEmergencyData(country: CountryCode, city: string): CityEmergencyData {
  if (country === "SN") {
    const policeCity = findSenegalCity(senegalPolice.villes, city);
    const santeCity = findSenegalCity(senegalSante.villes, city);
    const urgencesCity = findSenegalCity(senegalUrgences.urgences_medicales_par_ville, city);

    return {
      city,
      police: {
        commissariats: (policeCity?.commissariats ?? []).map((c) => ({
          nom: c.nom,
          adresse: c.adresse,
          telephone: c.telephone,
          telephoneAlt: "telephone_alternatif" in c ? c.telephone_alternatif : undefined,
        })),
        immigration: policeCity?.police_immigration
          ? {
              nom: policeCity.police_immigration.nom,
              adresse: policeCity.police_immigration.adresse,
              telephone: policeCity.police_immigration.telephone,
              note: "note" in policeCity.police_immigration ? String(policeCity.police_immigration.note) : undefined,
            }
          : undefined,
        hygiene: policeCity?.service_hygiene
          ? {
              nom: policeCity.service_hygiene.nom,
              adresse: policeCity.service_hygiene.adresse,
              telephone: policeCity.service_hygiene.telephone,
              note: "note" in policeCity.service_hygiene ? String(policeCity.service_hygiene.note) : undefined,
            }
          : undefined,
      },
      sante: {
        etablissements: (santeCity?.etablissements ?? []) as HealthFacility[],
        pharmacies: (santeCity?.pharmacies ?? []).map((p) => ({
          nom: p.nom,
          adresse: p.adresse,
          telephone: p.telephone,
          note: "note" in p ? String(p.note) : undefined,
        })),
      },
      urgencesContacts: (urgencesCity?.contacts ?? []).map((c) => ({
        nom: c.nom,
        telephone: c.telephone,
        note: "note" in c ? String(c.note) : undefined,
      })),
    };
  }

  const policeCity = findSenegalCity(gambiePolice.villes, city);
  const santeCity = findSenegalCity(gambieSante.villes, city);
  const urgencesCity = findSenegalCity(gambieUrgences.urgences_medicales_par_ville, city);

  return {
    city,
    police: {
      commissariats: (policeCity?.postes_police ?? []).map((c) => ({
        nom: c.nom,
        adresse: c.adresse,
        telephone: c.telephone,
        note: "note" in c ? String(c.note) : undefined,
      })),
      immigration: policeCity?.police_immigration
        ? {
            nom: policeCity.police_immigration.nom,
            adresse: policeCity.police_immigration.adresse,
            telephone: policeCity.police_immigration.telephone,
            note: policeCity.police_immigration.note,
            aVerifier: policeCity.police_immigration.a_verifier,
          }
        : undefined,
      hygiene: policeCity?.service_hygiene_sante_environnementale
        ? {
            nom: policeCity.service_hygiene_sante_environnementale.nom,
            adresse: policeCity.service_hygiene_sante_environnementale.adresse,
            telephone: policeCity.service_hygiene_sante_environnementale.telephone,
            note: policeCity.service_hygiene_sante_environnementale.note,
            aVerifier: policeCity.service_hygiene_sante_environnementale.a_verifier,
          }
        : undefined,
    },
    sante: {
      etablissements: (santeCity?.etablissements ?? []) as HealthFacility[],
      pharmacies: (santeCity?.pharmacies ?? []).map((p) => ({
        nom: p.nom,
        adresse: p.adresse,
        telephone: p.telephone,
        note: "note" in p ? String(p.note) : undefined,
      })),
    },
    urgencesContacts: (urgencesCity?.contacts ?? []).map((c) => ({
      nom: c.nom,
      telephone: c.telephone,
      note: "note" in c ? String(c.note) : undefined,
    })),
  };
}

export const NATIONAL_IMMIGRATION_HQ = {
  nom: gambiePolice.institution_nationale_immigration.nom,
  adresse: gambiePolice.institution_nationale_immigration.siege,
  telephone: gambiePolice.institution_nationale_immigration.telephone,
  note: gambiePolice.institution_nationale_immigration.role,
};
