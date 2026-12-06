/*
 * Copyright (c) 2026. Botts Innovative Research, Inc.
 * All Rights Reserved
 */

import type { Locale } from '@/app/contexts/LanguageContext';
import type {
    DiagnosticsRuleCatalogItem,
    DiagnosticsRuleParamCatalogItem,
} from '@/lib/data/oscar/RuntimeExtensionsApi';

type NonEnglishLocale = Exclude<Locale, 'en'>;

interface BuiltinRuleLocaleEntry {
    displayName: string;
    description: string;
    params: Record<string, string>;
}

const BUILTIN_UNIT_TRANSLATIONS: Record<NonEnglishLocale, Record<string, string>> = {
    es: {
        ratio: 'razón',
        '%': '%',
        days: 'días',
        hours: 'horas',
        months: 'meses',
        min: 'min',
        s: 's',
        ms: 'ms',
        faults: 'fallos',
        events: 'eventos',
        alarms: 'alarmas',
        spikes: 'picos',
        nps: 'nps',
        cps: 'cps',
        transitions: 'transiciones',
        lanes: 'carriles',
        kph: 'km/h',
        occupancies: 'ocupaciones',
        drops: 'cortes',
        errors: 'errores',
        packets: 'paquetes',
        reboots: 'reinicios',
    },
    fr: {
        ratio: 'ratio',
        '%': '%',
        days: 'jours',
        hours: 'heures',
        months: 'mois',
        min: 'min',
        s: 's',
        ms: 'ms',
        faults: 'défauts',
        events: 'événements',
        alarms: 'alarmes',
        spikes: 'pics',
        nps: 'nps',
        cps: 'cps',
        transitions: 'transitions',
        lanes: 'voies',
        kph: 'km/h',
        occupancies: 'passages',
        drops: 'coupures',
        errors: 'erreurs',
        packets: 'paquets',
        reboots: 'redémarrages',
    },
    el: {
        ratio: 'λόγος',
        '%': '%',
        days: 'ημέρες',
        hours: 'ώρες',
        months: 'μήνες',
        min: 'λεπτά',
        s: 'δευτ.',
        ms: 'ms',
        faults: 'σφάλματα',
        events: 'συμβάντα',
        alarms: 'συναγερμοί',
        spikes: 'αιχμές',
        nps: 'nps',
        cps: 'cps',
        transitions: 'μεταβάσεις',
        lanes: 'λωρίδες',
        kph: 'χλμ./ώρα',
        occupancies: 'διελεύσεις',
        drops: 'διακοπές',
        errors: 'σφάλματα',
        packets: 'πακέτα',
        reboots: 'επανεκκινήσεις',
    },
};

const BUILTIN_RULE_TRANSLATIONS: Record<string, Record<NonEnglishLocale, BuiltinRuleLocaleEntry>> = {
    'oscar.builtin.weather.rainfall-washout': {
        es: {
            displayName: 'Clasificador de lavado de radón por lluvia',
            description:
                'Detecta elevaciones simultáneas del fondo gamma en todos los canales (>=15 %) acompañadas de conteo estable de neutrones y una cola de decaimiento Pb-214 de 2–4 h.',
            params: {
                gammaRiseFactor:
                    'Razón de aumento gamma simultáneo en todos los canales sobre la línea base previa requerida para clasificar lavado por lluvia',
                neutronFlatTolerancePct:
                    'Desviación máxima permitida del fondo de neutrones (%) al clasificar lavado por lluvia',
            },
        },
        fr: {
            displayName: 'Classificateur de lessivage du radon par la pluie',
            description:
                'Détecte une hausse simultanée du bruit de fond gamma sur tous les canaux (>=15 %) associée à des neutrons stables et une décroissance Pb-214 caractéristique sur 2–4 h.',
            params: {
                gammaRiseFactor:
                    'Ratio de hausse gamma simultanée sur tous les canaux au-dessus de la ligne de base requis pour classer un lessivage par pluie',
                neutronFlatTolerancePct:
                    'Écart maximal toléré du bruit de fond neutrons (%) lors de la classification d’un lessivage par pluie',
            },
        },
        el: {
            displayName: 'Ταξινομητής έκπλυσης ραδονίου λόγω βροχόπτωσης',
            description:
                'Εντοπίζει ταυτόχρονη άνοδο του υποβάθρου γάμμα σε όλα τα κανάλια (>=15%) με σταθερές μετρήσεις νετρονίων και χαρακτηριστική ουρά αποσύνθεσης Pb-214 διάρκειας 2–4 ωρών.',
            params: {
                gammaRiseFactor:
                    'Λόγος ταυτόχρονης ανόδου γάμμα σε όλα τα κανάλια πάνω από τη γραμμή βάσης για ταξινόμηση έκπλυσης βροχής',
                neutronFlatTolerancePct:
                    'Μέγιστη επιτρεπτή απόκλιση υποβάθρου νετρονίων (%) κατά την ταξινόμηση έκπλυσης βροχής',
            },
        },
    },
    'oscar.builtin.gamma.diurnal-oscillation': {
        es: {
            displayName: 'Oscilación diaria del fondo gamma',
            description:
                'Señala oscilaciones térmicas o de PMT repetidas en ciclos de 24 horas que superan el umbral y divergen del comportamiento diario de los carriles pares.',
            params: {
                diurnalAmplitudeThresholdPct:
                    'Porcentaje de oscilación diaria pico-media del fondo gamma que activa la revisión de mantenimiento',
                minConsecutiveDays:
                    'Mínimo de días consecutivos marcados dentro de 7 días para activar el aviso',
                minFlaggedDays:
                    'Mínimo de días marcados (no consecutivos) dentro de 7 días para activar el aviso',
            },
        },
        fr: {
            displayName: 'Oscillation journalière du bruit de fond gamma',
            description:
                'Signale des oscillations thermiques ou PMT répétées sur 24 heures dépassant le seuil et s’écartant du comportement journalier des voies homologues.',
            params: {
                diurnalAmplitudeThresholdPct:
                    'Pourcentage d’oscillation journalière crête-à-moyenne du fond gamma déclenchant une revue de maintenance',
                minConsecutiveDays:
                    'Nombre minimal de jours consécutifs signalés sur 7 jours pour déclencher l’alerte',
                minFlaggedDays:
                    'Nombre minimal de jours signalés (non consécutifs) sur 7 jours pour déclencher l’alerte',
            },
        },
        el: {
            displayName: 'Ημερήσια διακύμανση υποβάθρου γάμμα',
            description:
                'Επισημαίνει επαναλαμβανόμενες 24ωρες θερμικές/PMT διακυμάνσεις υποβάθρου γάμμα πάνω από το όριο που αποκλίνουν από τις ομότιμες πύλες του σταθμού.',
            params: {
                diurnalAmplitudeThresholdPct:
                    'Ποσοστό ημερήσιας διακύμανσης υποβάθρου γάμμα (κορυφή προς μέσο όρο) για έλεγχο συντήρησης',
                minConsecutiveDays:
                    'Ελάχιστες συνεχόμενες ημέρες υπέρβασης εντός 7 ημερών για ενεργοποίηση',
                minFlaggedDays:
                    'Ελάχιστες μη συνεχόμενες ημέρες υπέρβασης εντός 7 ημερών για ενεργοποίηση',
            },
        },
    },
    'oscar.builtin.gamma.baseline-drift': {
        es: {
            displayName: 'Deriva de línea base gamma y rampa de envejecimiento',
            description:
                'Combina detección Page-Hinkley bilateral de cambios bruscos en 14 días (con correlación posmanipulación) y deriva lenta normalizada por pares en 60–180 días por envejecimiento PMT/AT.',
            params: {
                shortTermShiftThresholdPct:
                    'Porcentaje de desplazamiento sostenido de la línea base en 14 días que genera un aviso de deriva',
                maintenanceShiftThresholdPct:
                    'Porcentaje de desplazamiento sostenido de la línea base en 14 días que escala a mantenimiento',
                longTermRampThresholdPct:
                    'Porcentaje de deriva lenta normalizada por pares en 60–180 días que genera aviso de envejecimiento PMT/AT',
                longTermMinCleanDays:
                    'Mínimo de días limpios sin lluvia requeridos antes de evaluar la deriva lenta multimes',
            },
        },
        fr: {
            displayName: 'Dérive de ligne de base gamma et vieillissement plurimensuel',
            description:
                'Combine la détection Page-Hinkley bilatérale de sauts sur 14 jours (avec corrélation post-sabotage) et la dérive lente normalisée par pairs sur 60–180 jours liée au vieillissement PMT/HT.',
            params: {
                shortTermShiftThresholdPct:
                    'Pourcentage de décalage soutenu sur 14 jours déclenchant un avis de dérive',
                maintenanceShiftThresholdPct:
                    'Pourcentage de décalage soutenu sur 14 jours escaladant la gravité en maintenance',
                longTermRampThresholdPct:
                    'Pourcentage de dérive lente normalisée par pairs sur 60–180 jours déclenchant un avis de vieillissement PMT/HT',
                longTermMinCleanDays:
                    'Nombre minimal de jours sans pluie requis avant d’évaluer la dérive lente sur plusieurs mois',
            },
        },
        el: {
            displayName: 'Ολίσθηση γραμμής βάσης γάμμα & πολύμηνη γήρανση',
            description:
                'Συνδυάζει ανίχνευση απότομης μετατόπισης Page-Hinkley 14 ημερών (με συσχέτιση παραβίασης) και σταδιακή ολίσθηση γήρανσης PMT/υψηλής τάσης 60–180 ημερών κανονικοποιημένη ως προς ομότιμους.',
            params: {
                shortTermShiftThresholdPct:
                    'Ποσοστό παρατεταμένης μετατόπισης γραμμής βάσης 14 ημερών για συμβουλευτική ειδοποίηση ολίσθησης',
                maintenanceShiftThresholdPct:
                    'Ποσοστό παρατεταμένης μετατόπισης γραμμής βάσης 14 ημερών για κλιμάκωση σε συντήρηση',
                longTermRampThresholdPct:
                    'Ποσοστό σταδιακής ολίσθησης 60–180 ημερών (κανονικοποιημένης ως προς ομότιμους) για ειδοποίηση γήρανσης PMT/HV',
                longTermMinCleanDays:
                    'Ελάχιστες καθαρές ημέρες χωρίς βροχόπτωση πριν από την αξιολόγηση πολύμηνης ολίσθησης',
            },
        },
    },
    'oscar.builtin.gamma.channel-alignment': {
        es: {
            displayName: 'Alineación de canales y pilares gamma',
            description:
                'Detecta divergencia de un detector gamma individual o de un pilar maestro/esclavo frente a canales hermanos mantenida durante >=12 horas en 24 h.',
            params: {
                gammaAlignmentDivergencePct:
                    'Porcentaje de divergencia de un detector gamma o pilar respecto a los canales hermanos',
                minDivergentHours24h:
                    'Mínimo de horas en 24 h superando el umbral de divergencia',
            },
        },
        fr: {
            displayName: 'Alignement des canaux et piliers gamma',
            description:
                'Détecte la divergence d’un détecteur gamma unique ou d’un pilier maître/esclave par rapport aux canaux homologues pendant >=12 heures sur 24 h.',
            params: {
                gammaAlignmentDivergencePct:
                    'Pourcentage de divergence d’un détecteur gamma ou pilier par rapport aux canaux homologues',
                minDivergentHours24h:
                    'Nombre minimal d’heures sur 24 h dépassant le seuil de divergence',
            },
        },
        el: {
            displayName: 'Ευθυγράμμιση καναλιών & στηλών ανιχνευτή γάμμα',
            description:
                'Εντοπίζει απόκλιση μεμονωμένου ανιχνευτή γάμμα ή κύριας/δευτερεύουσας στήλης από τα υπόλοιπα κανάλια για >=12 ώρες εντός 24ώρου.',
            params: {
                gammaAlignmentDivergencePct:
                    'Ποσοστό απόκλισης μεμονωμένου ανιχνευτή γάμμα ή στήλης από τα αδελφά κανάλια',
                minDivergentHours24h:
                    'Ελάχιστες ώρες εντός 24ώρου με υπέρβαση του ορίου απόκλισης',
            },
        },
    },
    'oscar.builtin.gamma.hv-short-and-gl': {
        es: {
            displayName: 'Arco de AT gamma, cortocircuito a masa y Gamma Bajo repetido',
            description:
                'Detecta picos bidireccionales de alta tensión, ruido Fano excesivo, escaladores bloqueados o sin señal y fallos repetidos de Gamma Bajo (GL).',
            params: {
                highFanoThreshold:
                    'Umbral independiente de razón varianza-media Fano que indica arco de AT o ruido electrónico',
                pairedFanoThreshold:
                    'Umbral de razón Fano cuando coincide con picos bidireccionales de canal',
                minBadHours24h:
                    'Mínimo de horas anómalas en 24 h para activar el código de cortocircuito de AT o ruido',
                gammaLow7dThreshold:
                    'Mínimo de fallos Gamma Bajo (GL) en 7 días para activar revisión de mantenimiento',
                gammaLow24hThreshold:
                    'Mínimo de fallos Gamma Bajo (GL) en 24 h para activar revisión de mantenimiento',
            },
        },
        fr: {
            displayName: 'Arc HT gamma, court-circuit à la masse et Gamma Bas répétés',
            description:
                'Détecte les pics HT bidirectionnels, le bruit Fano excessif, les compteurs figés/morts et les défauts Gamma Bas (GL) répétés.',
            params: {
                highFanoThreshold:
                    'Seuil autonome du ratio variance/moyenne Fano indiquant un arc HT ou du bruit électronique',
                pairedFanoThreshold:
                    'Seuil du ratio Fano lorsqu’il est associé à des pics de canal bidirectionnels',
                minBadHours24h:
                    'Nombre minimal d’heures anormales sur 24 h pour déclencher le DTC de court-circuit HT ou bruit',
                gammaLow7dThreshold:
                    'Nombre minimal de défauts Gamma Bas (GL) sur 7 jours déclenchant une revue de maintenance',
                gammaLow24hThreshold:
                    'Nombre minimal de défauts Gamma Bas (GL) sur 24 h déclenchant une revue de maintenance',
            },
        },
        el: {
            displayName: 'Τόξο υψηλής τάσης γάμμα, βραχυκύκλωμα & επαναλαμβανόμενο Χαμηλό Γάμμα',
            description:
                'Εντοπίζει αμφίδρομες αιχμές υψηλής τάσης, υπερβολικό θόρυβο Fano, κολλημένους ή νεκρούς μετρητές και επαναλαμβανόμενα σφάλματα Χαμηλού Γάμμα (GL).',
            params: {
                highFanoThreshold:
                    'Αυτόνομο όριο λόγου διακύμανσης-μέσου Fano που υποδεικνύει τόξο υψηλής τάσης ή ηλεκτρονικό θόρυβο',
                pairedFanoThreshold:
                    'Όριο λόγου Fano όταν συνδυάζεται με αμφίδρομες αιχμές καναλιών',
                minBadHours24h:
                    'Ελάχιστες μη φυσιολογικές ώρες σε 24ωρο για ενεργοποίηση DTC βραχυκυκλώματος HV ή θορύβου',
                gammaLow7dThreshold:
                    'Ελάχιστα σφάλματα Χαμηλού Γάμμα (GL) σε 7 ημέρες για έλεγχο συντήρησης',
                gammaLow24hThreshold:
                    'Ελάχιστα σφάλματα Χαμηλού Γάμμα (GL) σε 24ωρο για έλεγχο συντήρησης',
            },
        },
    },
    'oscar.builtin.gamma.background-suppression': {
        es: {
            displayName: 'Supresión del fondo gamma',
            description:
                'Señala caídas repetidas >=10 % por supresión del fondo combinadas con alarmas gamma subumbral causadas por blindaje o vehículos estacionados.',
            params: {
                minDipEvents7d:
                    'Mínimo de eventos de caída de supresión del fondo >=10 % en 7 días',
                minSubThresholdAlarms7d:
                    'Mínimo de alarmas gamma subumbral en 7 días asociadas a caídas de supresión',
            },
        },
        fr: {
            displayName: 'Suppression du bruit de fond gamma',
            description:
                'Signale des chutes répétées >=10 % du bruit de fond associées à des alarmes gamma sous-seuil indiquant un écran ou des véhicules stationnés.',
            params: {
                minDipEvents7d:
                    'Nombre minimal de chutes de suppression du fond >=10 % sur 7 jours',
                minSubThresholdAlarms7d:
                    'Nombre minimal d’alarmes gamma sous-seuil sur 7 jours couplées à une suppression',
            },
        },
        el: {
            displayName: 'Καταστολή υποβάθρου γάμμα',
            description:
                'Επισημαίνει επαναλαμβανόμενες πτώσεις καταστολής υποβάθρου >=10% σε συνδυασμό με υπο-κατωφλικούς συναγερμούς γάμμα λόγω θωράκισης ή σταθμευμένων οχημάτων.',
            params: {
                minDipEvents7d:
                    'Ελάχιστα συμβάντα πτώσης καταστολής υποβάθρου >=10% σε 7 ημέρες',
                minSubThresholdAlarms7d:
                    'Ελάχιστοι υπο-κατωφλικοί συναγερμοί γάμμα σε 7 ημέρες σε συνδυασμό με πτώσεις καταστολής',
            },
        },
    },
    'oscar.builtin.gamma.high-fault-repeat': {
        es: {
            displayName: 'Fallos repetidos de Gamma Alto sin lluvia',
            description:
                'Detecta fallos recurrentes de Gamma Alto de recuperación rápida fuera de ventanas de lluvia e informa agrupaciones por turno (p. ej. rayos X NII adyacentes).',
            params: {
                gammaHigh7dThreshold:
                    'Mínimo de fallos de Gamma Alto sin lluvia en 7 días',
                gammaHigh24hThreshold:
                    'Mínimo de fallos de Gamma Alto sin lluvia en 24 horas',
            },
        },
        fr: {
            displayName: 'Défauts Gamma Haut répétés hors pluie',
            description:
                'Détecte les défauts Gamma Haut récurrents à rétablissement rapide hors pluie et signale les regroupements par poste (ex. scanner rayons X NII voisin).',
            params: {
                gammaHigh7dThreshold:
                    'Nombre minimal de défauts Gamma Haut hors pluie sur 7 jours',
                gammaHigh24hThreshold:
                    'Nombre minimal de défauts Gamma Haut hors pluie sur 24 heures',
            },
        },
        el: {
            displayName: 'Επαναλαμβανόμενα σφάλματα Υψηλού Γάμμα εκτός βροχόπτωσης',
            description:
                'Εντοπίζει επαναλαμβανόμενα σφάλματα Υψηλού Γάμμα ταχείας επαναφοράς εκτός περιόδων βροχόπτωσης και αναφέρει ομαδοποίηση ανά βάρδια (π.χ. γειτονικό X-ray NII).',
            params: {
                gammaHigh7dThreshold:
                    'Ελάχιστα σφάλματα Υψηλού Γάμμα εκτός βροχόπτωσης σε 7 ημέρες',
                gammaHigh24hThreshold:
                    'Ελάχιστα σφάλματα Υψηλού Γάμμα εκτός βροχόπτωσης σε 24 ώρες',
            },
        },
    },
    'oscar.builtin.neutron.corona-and-spikes': {
        es: {
            displayName: 'Descarga corona de AT en neutrones y humedad',
            description:
                'Identifica ráfagas de picos en un solo canal He-3 de neutrones y elevaciones en antifase al amanecer (04:00–08:00 UTC) por ciclo de humedad.',
            params: {
                minChannelSpikes7d:
                    'Mínimo de ráfagas de picos de neutrones en un solo canal en >=2 horas distintas en 7 días',
                singleHourSpikeThreshold:
                    'Umbral de conteo de picos de neutrones en una sola hora durante 7 días',
                morningCoronaRatio:
                    'Umbral de razón de fondo de neutrones entre madrugada (04:00–08:00 UTC) y mediodía',
                minMorningCoronaDays:
                    'Mínimo de días en 7 días con elevación matutina en antifase de neutrones',
            },
        },
        fr: {
            displayName: 'Effet corona HT neutrons et décharge d’humidité',
            description:
                'Identifie les salves de pics sur un canal He-3 unique et l’élévation matinale (04:00–08:00 UTC) en opposition de phase liée au cycle d’humidité.',
            params: {
                minChannelSpikes7d:
                    'Nombre minimal de salves de pics neutrons sur un seul canal sur >=2 heures distinctes en 7 jours',
                singleHourSpikeThreshold:
                    'Seuil de pics neutrons sur une seule heure sur 7 jours',
                morningCoronaRatio:
                    'Seuil du ratio de fond neutrons petit matin (04:00–08:00 UTC) par rapport à midi',
                minMorningCoronaDays:
                    'Nombre minimal de jours sur 7 jours présentant une hausse matinale en opposition de phase',
            },
        },
        el: {
            displayName: 'Εκκένωση κορώνας HV νετρονίων & υγρασία',
            description:
                'Αναγνωρίζει ριπές αιχμών σε μεμονωμένο κανάλι νετρονίων He-3 και πρωινή (04:00–08:00 UTC) άνοδο σε αντίφαση λόγω κύκλου υγρασίας.',
            params: {
                minChannelSpikes7d:
                    'Ελάχιστες ριπές αιχμών νετρονίων σε ένα κανάλι σε >=2 ξεχωριστές ώρες εντός 7 ημερών',
                singleHourSpikeThreshold:
                    'Όριο πλήθους αιχμών νετρονίων μέσα σε μία ώρα εντός 7 ημερών',
                morningCoronaRatio:
                    'Όριο λόγου υποβάθρου νετρονίων νωρίς το πρωί (04:00–08:00 UTC) προς το μεσημέρι',
                minMorningCoronaDays:
                    'Ελάχιστες ημέρες εντός 7 ημερών με πρωινή άνοδο νετρονίων σε αντίφαση',
            },
        },
    },
    'oscar.builtin.neutron.baseline-drift': {
        es: {
            displayName: 'Deriva de línea base y razón Fano en neutrones',
            description:
                'Detecta desplazamientos sostenidos de 14 días en la tasa de fondo de neutrones o razones de varianza Fano anómalas prolongadas.',
            params: {
                shiftThresholdPct:
                    'Umbral de desplazamiento porcentual sostenido del fondo de neutrones en 14 días',
                minAbsoluteDeltaNps:
                    'Variación absoluta mínima de neutrones (nps) requerida junto con el cambio porcentual',
                abnormalFanoHoursThreshold:
                    'Mínimo de horas en 14 días con razón Fano de neutrones anómala (>3,0 o <0,15)',
            },
        },
        fr: {
            displayName: 'Dérive de ligne de base et Fano neutrons',
            description:
                'Détecte les décalages soutenus sur 14 jours du taux de fond neutrons ou des ratios de variance Fano durablement anormaux.',
            params: {
                shiftThresholdPct:
                    'Seuil de décalage en pourcentage du fond neutrons soutenu sur 14 jours',
                minAbsoluteDeltaNps:
                    'Écart absolu minimal du taux de neutrons (nps) requis en plus du pourcentage',
                abnormalFanoHoursThreshold:
                    'Nombre minimal d’heures sur 14 jours avec ratio Fano neutrons anormal (>3,0 ou <0,15)',
            },
        },
        el: {
            displayName: 'Ολίσθηση γραμμής βάσης & λόγου Fano νετρονίων',
            description:
                'Εντοπίζει παρατεταμένη 14ήμερη μετατόπιση υποβάθρου νετρονίων ή παρατεταμένους μη φυσιολογικούς λόγους διακύμανσης Fano.',
            params: {
                shiftThresholdPct:
                    'Όριο ποσοστιαίας μετατόπισης υποβάθρου νετρονίων σε 14 ημέρες',
                minAbsoluteDeltaNps:
                    'Ελάχιστη απόλυτη μεταβολή ρυθμού νετρονίων (nps) μαζί με το ποσοστό μετατόπισης',
                abnormalFanoHoursThreshold:
                    'Ελάχιστες ώρες εντός 14 ημερών με μη φυσιολογικό λόγο Fano νετρονίων (>3,0 ή <0,15)',
            },
        },
    },
    'oscar.builtin.neutron.rf-gamma-crosstalk': {
        es: {
            displayName: 'Diafonía RF gamma a neutrones en pilar maestro',
            description:
                'Detecta alarmas simultáneas de gamma y neutrones cuando los conteos de neutrones ocurren estrictamente en el pilar maestro (n1+n2 >= 4× n3+n4).',
            params: {
                minEvents7d:
                    'Mínimo de eventos de alarma de neutrones inducidos por gamma solo en el pilar maestro en 7 días',
            },
        },
        fr: {
            displayName: 'Diaphonie RF gamma vers neutrons sur pilier maître',
            description:
                'Détecte les alarmes gamma et neutrons simultanées où les coups neutrons surviennent uniquement sur le pilier maître (n1+n2 >= 4× n3+n4).',
            params: {
                minEvents7d:
                    'Nombre minimal d’alarmes neutrons induites par gamma sur le pilier maître seul en 7 jours',
            },
        },
        el: {
            displayName: 'Παρεμβολή RF γάμμα προς νετρόνια στην κύρια στήλη',
            description:
                'Εντοπίζει ταυτόχρονους συναγερμούς γάμμα και νετρονίων όπου οι μετρήσεις νετρονίων εμφανίζονται αποκλειστικά στην κύρια στήλη (n1+n2 >= 4× n3+n4).',
            params: {
                minEvents7d:
                    'Ελάχιστα συμβάντα συναγερμού νετρονίων από γάμμα μόνο στην κύρια στήλη σε 7 ημέρες',
            },
        },
    },
    'oscar.builtin.tamper.switch-chatter': {
        es: {
            displayName: 'Rebote del interruptor de manipulación del gabinete',
            description:
                'Identifica conmutaciones rápidas de manipulación en un solo carril (>=5 transiciones/24 h con permanencia mediana <30 s), suprimidas durante cortes de CA del sitio.',
            params: {
                minTransitions24h:
                    'Mínimo de transiciones de manipulación en un solo carril en 24 horas',
                maxMedianDwellSec:
                    'Duración mediana máxima (segundos) que distingue rebote del interruptor de mantenimiento del gabinete',
            },
        },
        fr: {
            displayName: 'Battement du contact de sabotage d’armoire',
            description:
                'Identifie le battement rapide d’un contact de sabotage sur une seule voie (>=5 transitions/24 h avec durée médiane <30 s), filtré lors des coupures secteur.',
            params: {
                minTransitions24h:
                    'Nombre minimal de transitions de sabotage sur une seule voie en 24 heures',
                maxMedianDwellSec:
                    'Durée médiane maximale (secondes) distinguant un battement d’une ouverture pour maintenance',
            },
        },
        el: {
            displayName: 'Ασταθής επαφή διακόπτη παραβίασης ερμαρίου',
            description:
                'Αναγνωρίζει γρήγορες εναλλαγές διακόπτη παραβίασης σε μία λωρίδα (>=5 μεταβάσεις/24ωρο με διάμεση διάρκεια <30 δευτ.), με καταστολή κατά διακοπές ρεύματος AC.',
            params: {
                minTransitions24h:
                    'Ελάχιστες μεταβάσεις διακόπτη παραβίασης μίας λωρίδας σε 24 ώρες',
                maxMedianDwellSec:
                    'Μέγιστη διάμεση διάρκεια (δευτ.) που διακρίνει τρεμόπαιγμα διακόπτη από εργασία συντήρησης ερμαρίου',
            },
        },
    },
    'oscar.builtin.power.tamper-and-battery-survival': {
        es: {
            displayName: 'Pérdida de alimentación CA del sitio y autonomía de batería de respaldo',
            description:
                'Correlaciona avisos simultáneos de manipulación en múltiples carriles (<=30 s), agotamiento en 5–9 h y colapso temprano de batería de respaldo (<120 min).',
            params: {
                minSimultaneousLanes:
                    'Mínimo de carriles con manipulación en <=30 s para clasificar corte de CA del sitio',
                shortBatterySurvivalThresholdMin:
                    'Umbral de supervivencia de batería de respaldo (minutos) por debajo del cual se señala desgaste',
            },
        },
        fr: {
            displayName: 'Coupure secteur CA du site et autonomie de batterie de secours',
            description:
                'Corrèle les alertes de sabotage simultanées sur plusieurs voies (<=30 s), les signatures d’épuisement de 5–9 h et les chutes précoces de batterie (<120 min).',
            params: {
                minSimultaneousLanes:
                    'Nombre minimal de voies en sabotage sous 30 s pour classer une coupure secteur CA du site',
                shortBatterySurvivalThresholdMin:
                    'Seuil d’autonomie de batterie de secours (minutes) en dessous duquel le vieillissement est signalé',
            },
        },
        el: {
            displayName: 'Απώλεια ισχύος AC εγκατάστασης & αντοχή εφεδρικής μπαταρίας πύλης',
            description:
                'Συσχετίζει ταυτόχρονη ενεργοποίηση παραβίασης σε πολλές λωρίδες (<=30 δευτ.), εξάντληση 5–9 ωρών και πρόωρη κατάρρευση εφεδρικής μπαταρίας (<120 λεπτά).',
            params: {
                minSimultaneousLanes:
                    'Ελάχιστες λωρίδες με ενεργοποίηση παραβίασης εντός 30 δευτ. για ταξινόμηση διακοπής AC',
                shortBatterySurvivalThresholdMin:
                    'Όριο διάρκειας αντοχής εφεδρικής μπαταρίας (λεπτά) κάτω από το οποίο επισημαίνεται γήρανση μπαταρίας',
            },
        },
    },
    'oscar.builtin.occupancy.speed-and-alarm-anomaly': {
        es: {
            displayName: 'Anomalía de ocupación, sensor de velocidad y tasa de alarmas',
            description:
                'Detecta sensores de ocupación sin señal (0 en 48 h frente a pares activos), alarmas fijas en cada paso, activaciones fantasma <1 s, velocidad faltante o excesiva y tasas altas de alarma gamma.',
            params: {
                modalSpeedThresholdKph:
                    'Umbral de velocidad modal de tránsito sobre el cual se señala pérdida de sensibilidad MDQ',
                gammaAlarmRateThresholdPct:
                    'Umbral base de tasa de alarmas gamma en 7 días antes del ajuste por NORM de pares',
                ghostOccupancy24hThreshold:
                    'Mínimo de ocupaciones fantasma <1 s en 24 h',
                missingSpeedRatioThreshold:
                    'Fracción de ocupaciones sin lectura de velocidad durante 7 días',
                stuckAlarmRatio24h:
                    'Fracción en 24 h de ocupaciones con alarma que activa revisión por bloqueo en alarma',
            },
        },
        fr: {
            displayName: 'Anomalie d’occupation, capteur de vitesse et taux d’alarmes',
            description:
                'Détecte les capteurs d’occupation inactifs (0 passage/48 h vs pairs actifs), alarmes systématiques, déclenchements fantômes <1 s, vitesse absente ou excessive et taux d’alarmes gamma élevés.',
            params: {
                modalSpeedThresholdKph:
                    'Seuil de vitesse modale de passage au-delà duquel une perte de sensibilité MDQ est signalée',
                gammaAlarmRateThresholdPct:
                    'Seuil de taux d’alarmes gamma sur 7 jours avant normalisation NORM par pairs',
                ghostOccupancy24hThreshold:
                    'Nombre minimal de passages fantômes <1 s sur 24 h',
                missingSpeedRatioThreshold:
                    'Proportion de passages sans mesure de vitesse sur 7 jours',
                stuckAlarmRatio24h:
                    'Proportion sur 24 h de passages en alarme déclenchant une revue pour blocage en alarme',
            },
        },
        el: {
            displayName: 'Ανωμαλία παρουσίας, αισθητήρα ταχύτητας & ρυθμού συναγερμών',
            description:
                'Εντοπίζει νεκρούς αισθητήρες παρουσίας (0 διελεύσεις/48ωρο έναντι ενεργών ομότιμων), μόνιμο συναγερμό σε κάθε διέλευση, ψευδείς διελεύσεις <1 δευτ., ελλιπή ή υπερβολική ταχύτητα και υψηλούς ρυθμούς συναγερμού γάμμα.',
            params: {
                modalSpeedThresholdKph:
                    'Όριο επικρατούσας ταχύτητας διέλευσης πάνω από το οποίο επισημαίνεται υποβάθμιση ευαισθησίας MDQ',
                gammaAlarmRateThresholdPct:
                    'Βασικό όριο ρυθμού συναγερμών γάμμα 7 ημερών πριν από τη στάθμιση NORM ομότιμων',
                ghostOccupancy24hThreshold:
                    'Ελάχιστες ψευδείς διελεύσεις <1 δευτ. σε 24ωρο',
                missingSpeedRatioThreshold:
                    'Ποσοστό διελεύσεων χωρίς ένδειξη ταχύτητας εντός 7 ημερών',
                stuckAlarmRatio24h:
                    'Ποσοστό διελεύσεων σε συναγερμό εντός 24ώρου για έλεγχο κολλημένου συναγερμού',
            },
        },
    },
    'oscar.builtin.camera.optics-rtsp-and-ocr': {
        es: {
            displayName: 'Cortes RTSP de cámara, óptica nocturna y confianza OCR',
            description:
                'Detecta desconexiones frecuentes de RTSP, degradación nocturna de luminancia IR, caída en la confianza OCR P50 y ráfagas de errores de control WebRelay.',
            params: {
                cameraDrops24hThreshold:
                    'Número de desconexiones RTSP de cámara en 24 h que activa alerta de inestabilidad',
                cameraOfflineSec24hThreshold:
                    'Segundos acumulados de cámara fuera de línea en 24 h que activan alerta',
                ocrConfidenceDropRatio:
                    'Razón de confianza OCR P50 reciente frente a línea base bajo la cual se señala degradación',
                webrelayErrors24hThreshold:
                    'Número de errores de control o consulta WebRelay en 24 h',
            },
        },
        fr: {
            displayName: 'Coupures RTSP caméra, optique nocturne et confiance OCR',
            description:
                'Détecte les coupures RTSP répétées, la baisse de luminance IR nocturne, la chute de confiance OCR P50 et les salves d’erreurs de commande WebRelay.',
            params: {
                cameraDrops24hThreshold:
                    'Nombre de déconnexions RTSP caméra sur 24 h déclenchant une alerte d’instabilité',
                cameraOfflineSec24hThreshold:
                    'Durée cumulée hors ligne de la caméra (secondes) sur 24 h déclenchant une alerte',
                ocrConfidenceDropRatio:
                    'Ratio confiance OCR P50 récente / référence sous lequel la dégradation optique/OCR est signalée',
                webrelayErrors24hThreshold:
                    'Nombre d’erreurs de commande ou d’interrogation WebRelay sur 24 h',
            },
        },
        el: {
            displayName: 'Αστάθεια RTSP κάμερας, νυχτερινά οπτικά & αξιοπιστία OCR',
            description:
                'Εντοπίζει συχνές αποσυνδέσεις RTSP, νυχτερινή υποβάθμιση φωτισμού IR, πτώση εμπιστοσύνης OCR P50 και ριπές σφαλμάτων ελέγχου WebRelay.',
            params: {
                cameraDrops24hThreshold:
                    'Πλήθος αποσυνδέσεων RTSP κάμερας σε 24ωρο για ειδοποίηση αστάθειας',
                cameraOfflineSec24hThreshold:
                    'Συνολικά δευτερόλεπτα εκτός σύνδεσης κάμερας σε 24ωρο για ειδοποίηση',
                ocrConfidenceDropRatio:
                    'Λόγος πρόσφατης προς βασική εμπιστοσύνη OCR P50 κάτω από τον οποίο επισημαίνεται υποβάθμιση οπτικών/OCR',
                webrelayErrors24hThreshold:
                    'Πλήθος σφαλμάτων ελέγχου ή ανάγνωσης WebRelay σε 24ωρο',
            },
        },
    },
    'oscar.builtin.mobile.stabilization-and-battery': {
        es: {
            displayName: 'Batería, estabilización y calibración de detector móvil',
            description:
                'Supervisa la pérdida de autonomía de batería en RS-350 y Kromek D5, latencia y pérdida de bloqueo K-40, resolución energética (FWHM), desfase RTC y pérdida de GPS.',
            params: {
                minEstimatedRuntimeMin:
                    'Autonomía móvil mínima con carga completa (minutos) antes de emitir aviso',
                runtimeDecay30dThresholdPct:
                    'Umbral de caída porcentual de autonomía de batería en 30 días',
                maxStabilizationP95Sec:
                    'Umbral de duración P95 de estabilización K-40 en arranque en frío (segundos)',
                maxK40DriftPct:
                    'Umbral absoluto de deriva porcentual del pico K-40',
                maxRtcSkewSec:
                    'Desfase máximo del reloj interno RTC móvil (segundos)',
            },
        },
        fr: {
            displayName: 'Batterie, stabilisation et étalonnage d’unité mobile spectroscopique',
            description:
                'Surveille la baisse d’autonomie batterie des RS-350 et Kromek D5, la latence et perte de verrouillage K-40, la résolution énergétique (FWHM), la dérive RTC et la perte GPS.',
            params: {
                minEstimatedRuntimeMin:
                    'Autonomie minimale à pleine charge (minutes) avant avis de maintenance',
                runtimeDecay30dThresholdPct:
                    'Seuil de baisse en pourcentage de l’autonomie batterie sur 30 jours',
                maxStabilizationP95Sec:
                    'Seuil de durée P95 de stabilisation K-40 à froid (secondes)',
                maxK40DriftPct:
                    'Seuil absolu de dérive en pourcentage du pic K-40',
                maxRtcSkewSec:
                    'Dérive maximale de l’horloge interne RTC mobile (secondes)',
            },
        },
        el: {
            displayName: 'Μπαταρία, σταθεροποίηση & βαθμονόμηση κινητής φασματοσκοπικής μονάδας',
            description:
                'Παρακολουθεί τη μείωση αυτονομίας μπαταρίας RS-350 και Kromek D5, την καθυστέρηση και απώλεια κλειδώματος K-40, την ενεργειακή διακριτικότητα (FWHM), την απόκλιση RTC και την απώλεια GPS.',
            params: {
                minEstimatedRuntimeMin:
                    'Ελάχιστη αυτονομία πλήρους φόρτισης κινητής μονάδας (λεπτά) πριν από ειδοποίηση',
                runtimeDecay30dThresholdPct:
                    'Όριο ποσοστιαίας μείωσης αυτονομίας μπαταρίας σε 30 ημέρες',
                maxStabilizationP95Sec:
                    'Όριο διάρκειας P95 ψυχρής σταθεροποίησης K-40 (δευτ.)',
                maxK40DriftPct:
                    'Απόλυτο όριο ποσοστιαίας ολίσθησης κορυφής K-40',
                maxRtcSkewSec:
                    'Μέγιστη απόκλιση ρολογιού RTC κινητής μονάδας (δευτ.)',
            },
        },
    },
    'oscar.builtin.network.correlated-outage-and-uplink': {
        es: {
            displayName: 'Caída correlacionada multi-carril y salud del enlace de red',
            description:
                'Agrupa >=3 carriles que pierden conexión en <=3 s y señala degradación o errores de NIC, desfase NTP, bloqueos SMB de Cargo UFF e inestabilidad del túnel Zero-Trust.',
            params: {
                nicErrors24hThreshold:
                    'Errores de hardware RX/TX en la NIC del servidor en 24 h (junto con descartes RX en ráfagas)',
                ntpOffsetMsThreshold:
                    'Desfase máximo del reloj NTP del servidor (ms) antes de señalar deriva de sincronización',
                uffSmbLatencyMsThreshold:
                    'Umbral de latencia P95 del recurso SMB de Cargo UFF (ms)',
                tunnelDrops24hThreshold:
                    'Desconexiones del túnel Zero-Trust de federación en 24 h',
            },
        },
        fr: {
            displayName: 'Panne réseau corrélée multi-voies et santé de liaison',
            description:
                'Regroupe >=3 voies hors ligne en <=3 s et signale les dégradations/erreurs NIC, la dérive NTP, les blocages SMB Cargo UFF et les coupures du tunnel Zero-Trust.',
            params: {
                nicErrors24hThreshold:
                    'Erreurs matérielles RX/TX sur la carte réseau hôte en 24 h (avec pertes RX lors des salves)',
                ntpOffsetMsThreshold:
                    'Décalage maximal d’horloge NTP hôte (ms) avant signalement de dérive de synchronisation',
                uffSmbLatencyMsThreshold:
                    'Seuil de latence P95 du partage SMB Cargo UFF (ms)',
                tunnelDrops24hThreshold:
                    'Déconnexions du tunnel Zero-Trust de fédération sur 24 h',
            },
        },
        el: {
            displayName: 'Συσχετισμένη διακοπή δικτύου πολλαπλών λωρίδων & υγεία ζεύξης',
            description:
                'Ομαδοποιεί >=3 λωρίδες που αποσυνδέονται εντός <=3 δευτ. και επισημαίνει υποβάθμιση/σφάλματα NIC, απόκλιση NTP, καθυστερήσεις SMB Cargo UFF και αποσυνδέσεις σήραγγας Zero-Trust.',
            params: {
                nicErrors24hThreshold:
                    'Σφάλματα υλικού RX/TX κάρτας NIC διακομιστή σε 24ωρο (και απώλειες RX σε συσχετισμένες ριπές)',
                ntpOffsetMsThreshold:
                    'Μέγιστη απόκλιση ρολογιού NTP διακομιστή (ms) πριν από ειδοποίηση συγχρονισμού',
                uffSmbLatencyMsThreshold:
                    'Όριο καθυστέρησης P95 κοινόχρηστου πόρου SMB Cargo UFF (ms)',
                tunnelDrops24hThreshold:
                    'Αποσυνδέσεις σήραγγας ομοσπονδίας Zero-Trust σε 24ωρο',
            },
        },
    },
    'oscar.builtin.host.storage-thermal-and-tls': {
        es: {
            displayName: 'Desgaste SMART del servidor, limitación térmica, disco y vencimiento TLS',
            description:
                'Evalúa desgaste SMART y errores de NVMe/USB SSD, limitación térmica de CPU, días proyectados hasta 85 % de disco, copias verificadas desactualizadas y vencimiento del certificado TLS.',
            params: {
                nvmeWearThresholdPct:
                    'Umbral de advertencia de porcentaje usado SMART en NVMe o SSD USB',
                diskUsedThresholdPct:
                    'Umbral de advertencia de ocupación de disco del servidor',
                diskProjectionDaysThreshold:
                    'Umbral de días proyectados restantes hasta alcanzar el 85 % de uso de disco',
                thermalThrottleHours24h:
                    'Horas con limitación térmica de CPU en 24 h',
                tlsExpiryDaysThreshold:
                    'Umbral de advertencia de días restantes antes del vencimiento del certificado HTTPS TLS',
            },
        },
        fr: {
            displayName: 'Usure SMART hôte, bridage thermique, espace disque et expiration TLS',
            description:
                'Évalue l’usure SMART et les erreurs NVMe/SSD USB, le bridage thermique CPU, les jours projetés avant 85 % de disque, l’ancienneté des sauvegardes vérifiées et l’expiration TLS.',
            params: {
                nvmeWearThresholdPct:
                    'Seuil d’avertissement du pourcentage d’usure SMART NVMe ou SSD USB',
                diskUsedThresholdPct:
                    'Seuil d’avertissement d’occupation disque du serveur hôte',
                diskProjectionDaysThreshold:
                    'Seuil de jours projetés restants avant 85 % d’occupation disque',
                thermalThrottleHours24h:
                    'Heures avec bridage thermique CPU sur 24 h',
                tlsExpiryDaysThreshold:
                    'Seuil d’avertissement des jours restants avant expiration du certificat HTTPS TLS',
            },
        },
        el: {
            displayName: 'Φθορά SMART διακομιστή, θερμικός περιορισμός, δίσκος & λήξη TLS',
            description:
                'Αξιολογεί φθορά SMART και σφάλματα μέσου NVMe/USB SSD, θερμικό περιορισμό CPU, προβλεπόμενες ημέρες έως 85% δίσκου, παλαιά επαληθευμένα αντίγραφα και λήξη πιστοποιητικού TLS.',
            params: {
                nvmeWearThresholdPct:
                    'Όριο προειδοποίησης ποσοστού φθοράς SMART για δίσκο NVMe ή USB SSD',
                diskUsedThresholdPct:
                    'Όριο προειδοποίησης πληρότητας δίσκου διακομιστή',
                diskProjectionDaysThreshold:
                    'Όριο προβλεπόμενων ημερών έως την επίτευξη 85% πληρότητας δίσκου',
                thermalThrottleHours24h:
                    'Ώρες με θερμικό περιορισμό επεξεργαστή CPU εντός 24ώρου',
                tlsExpiryDaysThreshold:
                    'Όριο προειδοποίησης υπολειπόμενων ημερών έως τη λήξη πιστοποιητικού HTTPS TLS',
            },
        },
    },
    'oscar.builtin.ups.power-quality-and-runtime': {
        es: {
            displayName: 'Calidad eléctrica del SAI (UPS) y degradación de autonomía',
            description:
                'Evalúa indicadores de reemplazo de batería del SAI, ráfagas de caídas de tensión, transferencias repetidas a batería y degradación de autonomía en 30 días.',
            params: {
                brownouts30dThreshold:
                    'Caídas de tensión de entrada del SAI (<105 V) en 30 días',
                outages7dThreshold:
                    'Transferencias del SAI a batería en 7 días',
                runtimeDecay30dThresholdPct:
                    'Porcentaje de caída de autonomía con carga completa del SAI en 30 días',
            },
        },
        fr: {
            displayName: 'Qualité électrique de l’onduleur (UPS) et baisse d’autonomie',
            description:
                'Évalue les alertes de remplacement batterie UPS, les baisses de tension, les passages répétés sur batterie et la perte d’autonomie à pleine charge sur 30 jours.',
            params: {
                brownouts30dThreshold:
                    'Baisses de tension d’entrée onduleur (<105 V) sur 30 jours',
                outages7dThreshold:
                    'Passages sur batterie de l’onduleur sur 7 jours',
                runtimeDecay30dThresholdPct:
                    'Pourcentage de baisse d’autonomie pleine charge de l’onduleur sur 30 jours',
            },
        },
        el: {
            displayName: 'Ποιότητα ισχύος UPS & μείωση αυτονομίας μπαταρίας',
            description:
                'Αξιολογεί ενδείξεις αντικατάστασης μπαταρίας UPS, ριπές πτώσεων τάσης εισόδου, επαναλαμβανόμενες μεταβάσεις σε μπαταρία και 30ήμερη μείωση αυτονομίας πλήρους φόρτισης.',
            params: {
                brownouts30dThreshold:
                    'Πτώσεις τάσης εισόδου UPS (<105V) σε 30 ημέρες',
                outages7dThreshold:
                    'Μεταβάσεις UPS σε λειτουργία μπαταρίας σε 7 ημέρες',
                runtimeDecay30dThresholdPct:
                    'Ποσοστό μείωσης αυτονομίας πλήρους φόρτισης UPS σε 30 ημέρες',
            },
        },
    },
    'oscar.builtin.controller.config-and-reboot': {
        es: {
            displayName: 'Cambio de configuración del controlador, pérdida de máscara y reinicio aislado',
            description:
                'Detecta reducciones de máscara de canales SG2, cambios de parámetros del controlador, desfase horario y reinicios aislados diurnos filtrando reinicios simultáneos de >=3 carriles.',
            params: {
                siteRolloverMinLanes:
                    'Carriles simultáneos reiniciándose en la misma hora UTC tratados como cambio de día o reinicio planificado del sitio',
                clockSkewMinutesThreshold:
                    'Umbral de desfase del reloj del controlador en el cambio de medianoche (minutos)',
                maintenanceReboots7dThreshold:
                    'Reinicios aislados de carril en 7 días que escalan la severidad a MANTENIMIENTO',
            },
        },
        fr: {
            displayName: 'Dérive de configuration contrôleur, perte de masque et redémarrage isolé',
            description:
                'Détecte les réductions de masque de canaux SG2, modifications de paramètres, dérives d’horloge et redémarrages isolés tout en filtrant les bascules simultanées sur >=3 voies.',
            params: {
                siteRolloverMinLanes:
                    'Voies redémarrant simultanément dans la même heure UTC considérées comme bascule minuit ou redémarrage planifié',
                clockSkewMinutesThreshold:
                    'Seuil de dérive d’horloge du contrôleur lors du changement de minuit (minutes)',
                maintenanceReboots7dThreshold:
                    'Redémarrages isolés d’une voie sur 7 jours escaladant la gravité en MAINTENANCE',
            },
        },
        el: {
            displayName: 'Αλλαγή ρυθμίσεων ελεγκτή, απώλεια μάσκας & μεμονωμένη επανεκκίνηση',
            description:
                'Εντοπίζει μειώσεις μάσκας καναλιών SG2, αλλαγές παραμέτρων ελεγκτή, απόκλιση ρολογιού και μεμονωμένες επανεκκινήσεις, φιλτράροντας ταυτόχρονες αλλαγές ημέρας σε >=3 λωρίδες.',
            params: {
                siteRolloverMinLanes:
                    'Ταυτόχρονες λωρίδες σε επανεκκίνηση την ίδια ώρα UTC που θεωρούνται αλλαγή ημέρας ή προγραμματισμένη επανεκκίνηση',
                clockSkewMinutesThreshold:
                    'Όριο απόκλισης ρολογιού ελεγκτή κατά τη μεσονύκτια αλλαγή (λεπτά)',
                maintenanceReboots7dThreshold:
                    'Μεμονωμένες επανεκκινήσεις λωρίδας σε 7 ημέρες για κλιμάκωση σε ΣΥΝΤΗΡΗΣΗ',
            },
        },
    },
    'oscar.builtin.gamma.seasonal-and-yoy': {
        es: {
            displayName: 'Estabilidad estacional e interanual del detector gamma',
            description:
                'Evalúa la deriva interanual de línea base previa al amanecer del mismo mes, la amplitud estacional anual y su ensanchamiento, y el aumento interanual del ruido Fano 1 Hz en hora punta normalizado por pares.',
            params: {
                yoyBaselineDriftThresholdPct:
                    'Porcentaje de deriva interanual del mismo mes en línea base gamma previa al amanecer para revisión',
                seasonalAmplitudeThresholdPct:
                    'Amplitud estacional anual pico-valle del fondo gamma (% de la mediana anual) para revisión térmica',
                seasonalGrowthThresholdPct:
                    'Ensanchamiento interanual de la amplitud estacional gamma (puntos porcentuales) sobre el cambio de pares',
                yoyFanoDeltaThreshold:
                    'Aumento interanual mínimo de la razón Fano estacionaria a 1 Hz en hora punta en meses equivalentes',
                yoyFanoAbsoluteFloor:
                    'Piso mínimo absoluto de la razón Fano estacionaria a 1 Hz más reciente requerido junto con el delta interanual',
                minMonthsForSeasonal:
                    'Mínimo de meses calendario limpios en una ventana de 12 meses antes de evaluar amplitud estacional',
            },
        },
        fr: {
            displayName: 'Stabilité saisonnière et interannuelle du détecteur gamma',
            description:
                'Évalue la dérive interannuelle du même mois avant l’aube, l’amplitude saisonnière annuelle et son élargissement, ainsi que la hausse interannuelle du bruit Fano 1 Hz stationnaire normalisé par pairs.',
            params: {
                yoyBaselineDriftThresholdPct:
                    'Pourcentage de dérive interannuelle du même mois de la ligne de base gamma avant l’aube déclenchant une revue',
                seasonalAmplitudeThresholdPct:
                    'Amplitude saisonnière annuelle crête-à-creux (% de la médiane annuelle) déclenchant une revue thermique',
                seasonalGrowthThresholdPct:
                    'Élargissement interannuel de l’amplitude saisonnière gamma (points de %) au-dessus des pairs',
                yoyFanoDeltaThreshold:
                    'Hausse interannuelle minimale du ratio Fano gamma 1 Hz stationnaire en heure de pointe sur mois comparables',
                yoyFanoAbsoluteFloor:
                    'Plancher absolu minimal du dernier ratio Fano gamma 1 Hz stationnaire requis avec le delta interannuel',
                minMonthsForSeasonal:
                    'Nombre minimal de mois calendaires propres sur 12 mois avant d’évaluer l’amplitude saisonnière',
            },
        },
        el: {
            displayName: 'Εποχική & ετήσια σταθερότητα ανιχνευτή γάμμα',
            description:
                'Αξιολογεί την ετήσια ολίσθηση γραμμής βάσης ίδιου μήνα πριν την αυγή, το ετήσιο εποχικό εύρος γάμμα και τη διεύρυνσή του, καθώς και την ετήσια επιδείνωση του ενδοωριαίου θορύβου Fano 1 Hz με κανονικοποίηση ομότιμων.',
            params: {
                yoyBaselineDriftThresholdPct:
                    'Ποσοστό ετήσιας ολίσθησης ίδιου μήνα της ήσυχης γραμμής βάσης γάμμα πριν την αυγή για έλεγχο',
                seasonalAmplitudeThresholdPct:
                    'Ετήσιο εποχικό εύρος υποβάθρου γάμμα κορυφής-κοιλάδας (% ετήσιας διαμέσου) για έλεγχο θερμικής σταθερότητας',
                seasonalGrowthThresholdPct:
                    'Ετήσια διεύρυνση του εποχικού εύρους γάμμα (ποσοστιαίες μονάδες) πάνω από τη μεταβολή των ομότιμων',
                yoyFanoDeltaThreshold:
                    'Ελάχιστη ετήσια αύξηση του στάσιμου ενδοωριαίου λόγου Fano γάμμα 1 Hz σε αντίστοιχους μήνες',
                yoyFanoAbsoluteFloor:
                    'Ελάχιστο απόλυτο κατώφλι του πιο πρόσφατου ενδοωριαίου λόγου Fano γάμμα 1 Hz μαζί με την ετήσια αύξηση',
                minMonthsForSeasonal:
                    'Ελάχιστοι καθαροί ημερολογιακοί μήνες εντός 12μήνου πριν από την αξιολόγηση εποχικού εύρους',
            },
        },
    },
};

export function localizeDiagnosticUnit(unit: string | null | undefined, language: Locale): string {
    const trimmed = (unit ?? '').trim();
    if (!trimmed || language === 'en') {
        return trimmed;
    }
    const table = BUILTIN_UNIT_TRANSLATIONS[language];
    return table?.[trimmed] ?? table?.[trimmed.toLowerCase()] ?? trimmed;
}

export function localizeDiagnosticRule(
    rule: Pick<DiagnosticsRuleCatalogItem, 'ruleId' | 'displayName' | 'description'>,
    language: Locale
): { displayName: string; description: string } {
    if (language === 'en') {
        return {
            displayName: rule.displayName,
            description: rule.description,
        };
    }
    const entry = BUILTIN_RULE_TRANSLATIONS[rule.ruleId]?.[language];
    if (!entry) {
        return {
            displayName: rule.displayName,
            description: rule.description,
        };
    }
    return {
        displayName: entry.displayName || rule.displayName,
        description: entry.description || rule.description,
    };
}

export function localizeDiagnosticRuleParam(
    ruleId: string,
    param: Pick<DiagnosticsRuleParamCatalogItem, 'name' | 'description' | 'unit'>,
    language: Locale
): { description: string; unit: string } {
    const localizedUnit = localizeDiagnosticUnit(param.unit, language);
    if (language === 'en') {
        return {
            description: param.description,
            unit: localizedUnit,
        };
    }
    const localizedDesc = BUILTIN_RULE_TRANSLATIONS[ruleId]?.[language]?.params?.[param.name];
    return {
        description: localizedDesc || param.description,
        unit: localizedUnit,
    };
}
