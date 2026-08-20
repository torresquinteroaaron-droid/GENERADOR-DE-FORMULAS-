export type Language = 'es' | 'en';

export interface Translations {
  common: {
    appTitle: string;
    appSubtitle: string;
    loading: string;
    cancel: string;
    save: string;
    close: string;
    clear: string;
    copy: string;
    copied: string;
    apply: string;
    reset: string;
    search: string;
    all: string;
    atoms: string;
    atom: string;
    bonds: string;
    bond: string;
    elements: string;
    formula: string;
    mass: string;
    weight: string;
    geometry: string;
    hybridization: string;
    temperature: string;
    pressure: string;
    energy: string;
    error: string;
    success: string;
    generate: string;
    generating: string;
    export: string;
    settings: string;
    help: string;
    arLab: string;
    collab: string;
    aiAssistant: string;
    language: string;
  };
  nav: {
    inspectorMode: string;
    simulationMode: string;
    formulaTo3d: string;
    formulaTo3dTooltip: string;
    arModeTooltip: string;
    collabTooltip: string;
    exportTooltip: string;
    settingsTooltip: string;
    aiAssistantTooltip: string;
    searchPlaceholder: string;
    selectMolecule: string;
    noResults: string;
    generateForQuery: string;
    quickSwitch: string;
    mobileMenu: string;
  };
  inspector: {
    title: string;
    subtitle: string;
    tabs: {
      overview: string;
      quantum: string;
      composition: string;
      academic: string;
    };
    quickMetrics: {
      molWeight: string;
      totalAtoms: string;
      totalBonds: string;
      vseprGeometry: string;
    };
    properties: {
      formula: string;
      iupacName: string;
      category: string;
      smiles: string;
      dipoleMoment: string;
      tpsa: string;
      hBondDonors: string;
      hBondAcceptors: string;
      rotatableBonds: string;
      meltingPoint: string;
      boilingPoint: string;
      density: string;
      solubility: string;
      biologicalRole: string;
      industrialUses: string;
    };
    selectedAtom: {
      title: string;
      element: string;
      atomicNumber: string;
      atomicMass: string;
      electronegativity: string;
      valence: string;
      covalentRadius: string;
      vdwRadius: string;
      hybridization: string;
      coordinates: string;
      connectedBonds: string;
      clearSelection: string;
    };
    formulaBanner: {
      title: string;
      subtitle: string;
      button: string;
    };
    vibrations: {
      title: string;
      wavenumber: string;
      play: string;
      pause: string;
      amplitude: string;
      frequency: string;
    };
  };
  canvas: {
    representations: {
      ballAndStick: string;
      spaceFill: string;
      wireframe: string;
      surface: string;
      tubes: string;
    };
    colorSchemes: {
      cpk: string;
      polarity: string;
      hybridization: string;
      elementalRainbow: string;
      temperature: string;
    };
    controls: {
      representation: string;
      colorScheme: string;
      showBonds: string;
      showLabels: string;
      showBondLengths: string;
      showElectronCloud: string;
      autoRotate: string;
      resetCamera: string;
      fullscreen: string;
      measurements: string;
      measureDistance: string;
      measureAngle: string;
      measureDihedral: string;
      clearMeasurement: string;
      vibrations: string;
      clippingPlane: string;
      atomScale: string;
      bondScale: string;
    };
    measurements: {
      instructionDistance: string;
      instructionAngle: string;
      instructionDihedral: string;
      resultDistance: string;
      resultAngle: string;
      resultDihedral: string;
    };
    touchHints: {
      rotate: string;
      zoom: string;
      pan: string;
      select: string;
    };
  };
  formulaTable: {
    title: string;
    subtitle: string;
    toggleButton: string;
    toggleButtonTooltip: string;
    addRow: string;
    saveCurrentMolecule: string;
    clearTable: string;
    exportCsv: string;
    exportJson: string;
    importFormulas: string;
    searchPlaceholder: string;
    totalFormulas: string;
    formatToolbar: {
      title: string;
      subscripts: string;
      superscripts: string;
      charges: string;
      groups: string;
      symbols: string;
      autoSubscript: string;
      autoSubscriptActive: string;
      cleanFormatting: string;
      insertHint: string;
    };
    presets: {
      title: string;
      all: string;
      acidsBases: string;
      hydrocarbons: string;
      saltsMinerals: string;
      gases: string;
      biomolecules: string;
      complexes: string;
    };
    columns: {
      index: string;
      formula: string;
      name: string;
      category: string;
      state: string;
      molarMass: string;
      composition: string;
      geometry: string;
      actions: string;
    };
    categories: {
      inorganic: string;
      organic: string;
      acid: string;
      base: string;
      salt: string;
      biomolecule: string;
      complex: string;
      gas: string;
      other: string;
    };
    states: {
      solid: string;
      liquid: string;
      gas: string;
      aqueous: string;
    };
    actions: {
      loadIn3D: string;
      currentlyIn3D: string;
      duplicate: string;
      delete: string;
      copyFormula: string;
      editRow: string;
      quickFormat: string;
    };
    dockModes: {
      dockBottom: string;
      dockSide: string;
      expand: string;
      collapse: string;
      close: string;
    };
    emptyState: string;
    emptyStateAction: string;
    loadedToast: string;
  };
  simulation: {
    title: string;
    subtitle: string;
  };
  formulaModal: {
    title: string;
    badge: string;
    description: string;
    inputLabel: string;
    inputPlaceholder: string;
    inputExamples: string;
    presetsTitle: string;
    presetCategories: {
      fundamentals: string;
      organics: string;
      acidsAndMinerals: string;
      advanced: string;
    };
    breakdownTitle: string;
    molarMass: string;
    totalAtoms: string;
    vseprGeometry: string;
    empiricalFormula: string;
    elementalComposition: string;
    massPercentage: string;
    pubchemToggle: string;
    pubchemDesc: string;
    generateBtn: string;
    generatingBtn: string;
    readyStatus: string;
    invalidStatus: string;
  };
  exportModal: {
    title: string;
    description: string;
    formats: {
      stl: { name: string; desc: string };
      obj: { name: string; desc: string };
      gltf: { name: string; desc: string };
      pdb: { name: string; desc: string };
      cif: { name: string; desc: string };
      png: { name: string; desc: string };
      json: { name: string; desc: string };
    };
    options: {
      scale: string;
      resolution: string;
      includeBonds: string;
      transparentBg: string;
    };
    downloadBtn: string;
  };
  settingsModal: {
    title: string;
    description: string;
    languageSection: string;
    themeSection: string;
    themes: {
      dark: string;
      light: string;
      academic: string;
    };
    geometricScaling: string;
    atomScale: string;
    bondScale: string;
    webglShaders: string;
    shadows: string;
    ambientLighting: string;
    platformInfo: string;
  };
  arLab: {
    title: string;
    subtitle: string;
    cameraStarting: string;
    cameraError: string;
    calibrateSurface: string;
    scaleModel: string;
    rotateModel: string;
    lighting: string;
    exitAr: string;
    instructions: string[];
  };
  collabModal: {
    title: string;
    description: string;
    roomId: string;
    userName: string;
    joinBtn: string;
    activeUsers: string;
    presenterMode: string;
    sendMsg: string;
    connected: string;
    disconnected: string;
  };
  aiAssistant: {
    title: string;
    subtitle: string;
    badge: string;
    placeholder: string;
    send: string;
    suggestedPrompts: string[];
    capabilities: string[];
    chemistryAnalysis: string;
    reactionMechanism: string;
    spectroscopyIR: string;
    pharmacology: string;
  };
  categories: {
    Organic: string;
    Biomolecule: string;
    Inorganic: string;
    Nanomaterial: string;
    Nanotechnology: string;
    Pharmaceutical: string;
    'Crystal Lattice': string;
    All: string;
  };
}
