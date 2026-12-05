/* ==========================================================================
   Datos base de BarrioVivo — Plataforma vecinal de reportes y convivencia
   ========================================================================== */

window.BARRIOVIVO_SEED = {
  roles: {
    usuario: {
      id: "usuario",
      name: "Usuario",
      subtitle: "Vecino / Residente",
      person: "Andrea Morales",
      color: "#14532d",
      shortAction: "Puedes reportar con plantillas rápidas, apoyar casos en el mapa, comentar y unirte a jornadas.",
      desc: "Reporta problemas con evidencia, apoya prioridades del mapa y participa en jornadas vecinales."
    },
    moderador: {
      id: "moderador",
      name: "Moderador",
      subtitle: "Líder de Pasaje / Directiva",
      person: "Carlos Ramírez",
      color: "#b45309",
      shortAction: "Abre cualquier reporte para verificarlo en terreno o moderar comentarios irrespetuosos.",
      desc: "Valida que los reportes sean reales, evita duplicados y cuida el respeto en los comentarios."
    },
    administrador: {
      id: "administrador",
      name: "Administrador",
      subtitle: "Gestión Comunitaria",
      person: "Sofía Delgado",
      color: "#0369a1",
      shortAction: "Puedes pasar reportes a «En proceso» y convocar nuevas jornadas en la pestaña Jornadas.",
      desc: "Coordina reparaciones, actualiza estados operativos y organiza jornadas comunitarias."
    },
    supervisor: {
      id: "supervisor",
      name: "Supervisor",
      subtitle: "Comité de Convivencia / Alcaldía",
      person: "Mtro. Jorge Aguilar",
      color: "#9f1239",
      shortAction: "Tienes control para aprobar cierres definitivos («Resuelto») y auditar la bitácora.",
      desc: "Audita tiempos de atención, verifica evidencias de solución y aprueba cierres definitivos."
    }
  },

  templates: [
    {
      id: "tpl-luz",
      emoji: "💡",
      label: "Luminaria apagada",
      sub: "Seguridad nocturna",
      category: "Luminaria",
      title: "Poste de luz apagado en zona peatonal",
      desc: "La luminaria lleva varios días sin encender por la noche y deja oscuro el paso de vecinos y estudiantes.",
      photo: "assets/reporte-luminaria.jpg"
    },
    {
      id: "tpl-bache",
      emoji: "🚧",
      label: "Bache en calle",
      sub: "Riesgo vial",
      category: "Calle",
      title: "Bache profundo en esquina transitada",
      desc: "El asfalto cedió cerca de la cuneta y representa riesgo para motociclistas, bicicletas y peatones.",
      photo: "assets/reporte-bache.jpg"
    },
    {
      id: "tpl-basura",
      emoji: "🗑️",
      label: "Basura acumulada",
      sub: "Recolección",
      category: "Limpieza",
      title: "Contenedor desbordado sin recolección",
      desc: "Se acumularon bolsas alrededor del basurero público y genera malos olores en la acera.",
      photo: "assets/reporte-basura.jpg"
    },
    {
      id: "tpl-parque",
      emoji: "🌳",
      label: "Parque o área verde",
      sub: "Espacio común",
      category: "Parque",
      title: "Bancas o jardín necesitan mantenimiento",
      desc: "El área verde requiere limpieza, poda o reparación de bancas para que familias y jóvenes puedan usarla.",
      photo: "assets/reporte-parque.jpg"
    },
    {
      id: "tpl-agua",
      emoji: "💧",
      label: "Fuga de agua",
      sub: "Desperdicio",
      category: "Calle",
      title: "Fuga de agua potable en acera",
      desc: "Hay salida constante de agua desde una tubería dañada junto al cordón de la calle.",
      photo: "assets/reporte-bache.jpg"
    },
    {
      id: "tpl-conv",
      emoji: "🛡️",
      label: "Zona oscura / paso",
      sub: "Prevención",
      category: "Luminaria",
      title: "Paso peatonal requiere mejor visibilidad",
      desc: "Solicitamos poda de ramas que tapan la luz y señalización preventiva para mejorar la seguridad nocturna.",
      photo: "assets/reporte-luminaria.jpg"
    }
  ],

  reports: [
    {
      id: "BV-104",
      title: "Luminaria apagada frente a la parada norte",
      category: "Luminaria",
      icon: "💡",
      sector: "Av. Los Pinos · Esquina Norte",
      x: 24,
      y: 35,
      status: "Reportado",
      votes: 34,
      voted: false,
      author: "Andrea Morales",
      time: "Hace 2 h",
      photo: "assets/reporte-luminaria.jpg",
      desc: "Lleva cuatro noches apagada justo donde bajan los jóvenes que regresan de estudiar a las 7:00 p. m.",
      comments: [
        {
          id: "c1",
          author: "Luis Mejía (Vecino)",
          time: "Hace 1 h",
          text: "Confirmo, anoche pasé por ahí y está completamente oscuro. Apoyo este reporte.",
          moderated: false
        }
      ]
    },
    {
      id: "BV-103",
      title: "Bache profundo en curva del Centro Escolar",
      category: "Calle",
      icon: "🚧",
      sector: "Centro Escolar · Acera Este",
      x: 74,
      y: 26,
      status: "En proceso",
      votes: 48,
      voted: true,
      author: "Daniela Cruz",
      time: "Ayer",
      photo: "assets/reporte-bache.jpg",
      desc: "Con las lluvias creció el hundimiento junto a la esquina escolar. Varios vehículos invaden la acera para esquivarlo.",
      comments: [
        {
          id: "c2",
          author: "Carlos Ramírez (Moderador)",
          time: "Ayer · 14:20",
          text: "Verificado en sitio con fotografía. Se priorizó por cercanía al centro escolar.",
          moderated: false
        },
        {
          id: "c3",
          author: "Sofía Delgado (Administrador)",
          time: "Hoy · 08:40",
          text: "Cuadrilla de bacheo confirmada para este jueves en la mañana.",
          moderated: false
        }
      ]
    },
    {
      id: "BV-102",
      title: "Basurero desbordado en Pasaje Las Flores",
      category: "Limpieza",
      icon: "🗑️",
      sector: "Pasaje Las Flores · Casa #14",
      x: 68,
      y: 68,
      status: "Verificado",
      votes: 27,
      voted: false,
      author: "Kevin Serrano",
      time: "Hace 5 h",
      photo: "assets/reporte-basura.jpg",
      desc: "El camión recolector no pasó ayer y las bolsas bloquean parte del paso peatonal de la esquina.",
      comments: [
        {
          id: "c4",
          author: "Carlos Ramírez (Moderador)",
          time: "Hace 3 h",
          text: "Reporte verificado. Se envió aviso al servicio municipal de aseo.",
          moderated: false
        }
      ]
    },
    {
      id: "BV-101",
      title: "Bancas restauradas y jardín limpio en Parque Central",
      category: "Parque",
      icon: "🌳",
      sector: "Parque Central · Costado Sur",
      x: 46,
      y: 53,
      status: "Resuelto",
      votes: 62,
      voted: true,
      author: "Jóvenes Los Pinos",
      time: "Hace 3 días",
      photo: "assets/reporte-parque.jpg",
      desc: "Tras el reporte comunitario, 18 vecinos pintaron las bancas, podaron el césped y sembraron plantas ornamentales.",
      comments: [
        {
          id: "c5",
          author: "Mtro. Jorge Aguilar (Supervisor)",
          time: "Hace 2 días",
          text: "Cierre aprobado con evidencia fotográfica. Excelente articulación vecinal.",
          moderated: false
        }
      ]
    }
  ],

  jornadas: [
    {
      id: "jor-1",
      title: "Sábado Verde: siembra y mantenimiento del Parque Central",
      date: "Sábado · 8:00 a. m.",
      place: "Parque Central · Kiosco",
      volunteers: 14,
      goal: 20,
      joined: false,
      photo: "assets/reporte-parque.jpg",
      desc: "Sembraremos plantas nativas y terminaremos de retocar las bancas del lado norte. Incluye hidratación y guantes."
    },
    {
      id: "jor-2",
      title: "Caminata de revisión nocturna de luminarias",
      date: "Jueves · 6:30 p. m.",
      place: "Entrada Sur · Parada de buses",
      volunteers: 9,
      goal: 12,
      joined: true,
      photo: "assets/reporte-luminaria.jpg",
      desc: "Recorrido vecinal acompañado por líderes de pasaje para mapear puntos oscuros y entregar informe único a mantenimiento."
    },
    {
      id: "jor-3",
      title: "Campaña de acera limpia en Pasaje Las Flores",
      date: "Domingo · 9:00 a. m.",
      place: "Pasaje Las Flores · Esquina",
      volunteers: 11,
      goal: 15,
      joined: false,
      photo: "assets/reporte-basura.jpg",
      desc: "Colocación de señalización de horarios de recolección y limpieza conjunta de cunetas antes de lluvias."
    }
  ],

  rules: [
    {
      icon: "📍",
      title: "Evidencia real, cero rumores",
      desc: "Cada reporte incluye ubicación y descripción concreta del problema físico, nunca ataques personales."
    },
    {
      icon: "🤝",
      title: "Trato vecinal respetuoso",
      desc: "Los comentarios buscan sumar soluciones. No se permiten insultos ni exposición de datos privados."
    },
    {
      icon: "⚖️",
      title: "Prioridad justa por apoyo",
      desc: "Los reportes más apoyados y los que afectan zonas escolares o de seguridad suben automáticamente."
    },
    {
      icon: "✅",
      title: "Cierre con constancia",
      desc: "Solo Supervisión puede marcar un caso como «Resuelto» tras confirmar evidencia real de mejora."
    }
  ],

  activity: [
    { time: "Hoy · 08:40", text: "Admin pasó BV-103 (Bache Centro Escolar) a «En proceso» con cuadrilla programada." },
    { time: "Hace 2 h", text: "Andrea Morales publicó reporte BV-104 con plantilla «Luminaria apagada»." },
    { time: "Hace 3 h", text: "Moderación verificó en terreno el caso BV-102 (Pasaje Las Flores)." },
    { time: "Hace 2 días", text: "Supervisión aprobó cierre con evidencia fotográfica de BV-101 (Parque Central)." }
  ]
};
