import { useCallback, useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import { historiqueMessages } from "../api/jugeApi";
import { lireToken, messageErreur } from "../api/client";

const URL_WEBSOCKET = `${import.meta.env.VITE_API_URL.replace(/^http/, "ws")}/ws`;

export default function useMessagerieJury(hackathonId) {
  const [messages, setMessages] = useState([]);
  const [connecte, setConnecte] = useState(false);
  const [erreur, setErreur] = useState("");
  const clientRef = useRef(null);

  useEffect(() => {
    let actif = true;

    // 1. L'historique, par une requete HTTP classique
    historiqueMessages(hackathonId)
      .then((historique) => actif && setMessages(historique))
      .catch((e) => actif && setErreur(messageErreur(e)));

    // 2. La connexion en temps reel
    const client = new Client({
      brokerURL: URL_WEBSOCKET,
      connectHeaders: { Authorization: `Bearer ${lireToken()}` },
      reconnectDelay: 5000,
      onConnect: () => {
        setConnecte(true);
        client.subscribe(`/topic/hackathons/${hackathonId}/messages`, (trame) => {
          const nouveau = JSON.parse(trame.body);
          // On ignore un message deja present (par exemple recu pendant le chargement de l'historique)
          setMessages((actuels) => (actuels.some((m) => m.id === nouveau.id) ? actuels : [...actuels, nouveau]));
        });
      },
      onWebSocketClose: () => setConnecte(false),
      onStompError: () => setConnecte(false),
    });

    client.activate();
    clientRef.current = client;

    // 3. En quittant la page : on ferme la connexion
    return () => {
      actif = false;
      client.deactivate();
    };
  }, [hackathonId]);

  const envoyer = useCallback(
    (contenu) => {
      const client = clientRef.current;
      if (!client?.connected) return false;
      client.publish({
        destination: `/app/hackathons/${hackathonId}/messages`,
        body: JSON.stringify({ contenu }),
      });
      return true;
    },
    [hackathonId]
  );

  return { messages, connecte, erreur, envoyer };
}