# Enregistrer la voix de Romuald

Ouvre le [script PDF](Script-Romuald.pdf) pour enregistrer sur papier ou utilise le [prompteur](prompteur.html) pour suivre les quatre vidéos en silence. Place le dossier `voix-off` à côté des quatre MP4 d’origine pour afficher l’image. Le prompteur fonctionne aussi sans ces fichiers avec un chronomètre.

## Une prise par vidéo

1. Repars de zéro pour chaque vidéo. Le décompte du prompteur précède le montage. Retire seulement ce décompte du fichier enregistré.
2. Laisse 0,300 seconde au début de la piste. Chaque ligne indique le début et la fin du fichier voix d’origine, respirations comprises. La colonne « Pause » inclut le silence jusqu’à la réplique suivante. La dernière indique le silence de fin. Ne rajoute pas de pause au-delà de ces repères.
3. Si tu finis une phrase en avance, attends le prochain départ. Vérifie le résultat avec la piste d’origine coupée. Le minutage suit la durée de l’image, même si le lecteur arrondit la fin du MP4.

## Une prise par réplique

Les fichiers du dossier `prises` contiennent uniquement les mots à dire. Nomme les enregistrements à partir du même identifiant et place-les aux horaires d’entrée du [tableau CSV](minutage.csv). N’ajoute pas de silence au début de chaque enregistrement individuel.

Les fichiers `-voix.txt` donnent la lecture seule par vidéo. Les fichiers `-minute.txt` donnent la version minutée. Les fichiers SRT contiennent une réplique par plage de voix. Les nombres sont écrits en lettres. Le texte est celui de la narration, qui peut différer des indications à l’écran. Les temps utilisent le format minutes, secondes et millisecondes, ou heures, minutes, secondes et millisecondes pour le SRT.
