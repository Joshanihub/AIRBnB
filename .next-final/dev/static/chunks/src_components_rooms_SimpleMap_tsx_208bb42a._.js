(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/components/rooms/SimpleMap.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>SimpleMap
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
// Import leaflet libraries dynamically
let MapContainer = null;
let TileLayer = null;
let Marker = null;
let Popup = null;
let L = null;
function SimpleMap({ rooms }) {
    _s();
    const [isLoaded, setIsLoaded] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [hasError, setHasError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [MapComponent, setMapComponent] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "SimpleMap.useEffect": ()=>{
            const loadMapLibraries = {
                "SimpleMap.useEffect.loadMapLibraries": async ()=>{
                    try {
                        // Dynamically import leaflet libraries
                        const [reactLeaflet, leaflet] = await Promise.all([
                            __turbopack_context__.A("[project]/node_modules/react-leaflet/lib/index.js [app-client] (ecmascript, async loader)"),
                            __turbopack_context__.A("[project]/node_modules/leaflet/dist/leaflet-src.js [app-client] (ecmascript, async loader)")
                        ]);
                        // Set global variables
                        MapContainer = reactLeaflet.MapContainer;
                        TileLayer = reactLeaflet.TileLayer;
                        Marker = reactLeaflet.Marker;
                        Popup = reactLeaflet.Popup;
                        L = leaflet;
                        // Fix for default marker icon issue
                        delete L.Icon.Default.prototype._getIconUrl;
                        L.Icon.Default.mergeOptions({
                            iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
                            iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
                            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png'
                        });
                        // Add CSS
                        if ("TURBOPACK compile-time truthy", 1) {
                            const link = document.createElement('link');
                            link.rel = 'stylesheet';
                            link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
                            document.head.appendChild(link);
                        }
                        // Create map component
                        const MapComp = {
                            "SimpleMap.useEffect.loadMapLibraries.MapComp": ()=>{
                                // Custom Marker Icon
                                const customIcon = new L.DivIcon({
                                    className: 'custom-div-icon',
                                    html: `<div style="background-color: #EB5E28; width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.3); transform: rotate(45deg);"><div style="transform: rotate(-45deg); width: 100%; text-align: center; color: white; font-weight: bold; font-size: 14px;">A</div></div>`,
                                    iconSize: [
                                        40,
                                        40
                                    ],
                                    iconAnchor: [
                                        20,
                                        40
                                    ],
                                    popupAnchor: [
                                        0,
                                        -40
                                    ]
                                });
                                // Get coordinates for rooms
                                const getCoords = {
                                    "SimpleMap.useEffect.loadMapLibraries.MapComp.getCoords": (room)=>{
                                        if (room.latitude && room.longitude) return [
                                            room.latitude,
                                            room.longitude
                                        ];
                                        const baseLat = -3.5;
                                        const baseLng = 40.0;
                                        const latOffset = (room.id % 20 - 10) * 0.15;
                                        const lngOffset = (room.id % 15 - 7) * 0.25;
                                        return [
                                            baseLat + latOffset,
                                            baseLng + lngOffset
                                        ];
                                    }
                                }["SimpleMap.useEffect.loadMapLibraries.MapComp.getCoords"];
                                const getMapCenter = {
                                    "SimpleMap.useEffect.loadMapLibraries.MapComp.getMapCenter": ()=>{
                                        if (rooms.length === 0) return [
                                            -3.5,
                                            40.0
                                        ];
                                        const validCoords = rooms.map({
                                            "SimpleMap.useEffect.loadMapLibraries.MapComp.getMapCenter.validCoords": (room)=>getCoords(room)
                                        }["SimpleMap.useEffect.loadMapLibraries.MapComp.getMapCenter.validCoords"]);
                                        const avgLat = validCoords.reduce({
                                            "SimpleMap.useEffect.loadMapLibraries.MapComp.getMapCenter": (sum, coords)=>sum + coords[0]
                                        }["SimpleMap.useEffect.loadMapLibraries.MapComp.getMapCenter"], 0) / validCoords.length;
                                        const avgLng = validCoords.reduce({
                                            "SimpleMap.useEffect.loadMapLibraries.MapComp.getMapCenter": (sum, coords)=>sum + coords[1]
                                        }["SimpleMap.useEffect.loadMapLibraries.MapComp.getMapCenter"], 0) / validCoords.length;
                                        return [
                                            avgLat,
                                            avgLng
                                        ];
                                    }
                                }["SimpleMap.useEffect.loadMapLibraries.MapComp.getMapCenter"];
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(MapContainer, {
                                    center: getMapCenter(),
                                    zoom: rooms.length > 0 ? 9 : 6,
                                    style: {
                                        height: '100%',
                                        width: '100%',
                                        minHeight: '600px'
                                    },
                                    scrollWheelZoom: true,
                                    className: "z-0",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(TileLayer, {
                                            url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
                                            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors © <a href="https://carto.com/attributions">CARTO</a>'
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/rooms/SimpleMap.tsx",
                                            lineNumber: 91,
                                            columnNumber: 15
                                        }, this),
                                        rooms.map({
                                            "SimpleMap.useEffect.loadMapLibraries.MapComp": (room)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Marker, {
                                                    position: getCoords(room),
                                                    icon: customIcon,
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Popup, {
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "p-2 min-w-[200px] bg-bnb-dark text-bnb-cream",
                                                            children: [
                                                                room.images && room.images.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                                                    src: room.images[0].image_url || room.images[0] || '/placeholder-property.jpg',
                                                                    alt: room.name,
                                                                    className: "w-full h-24 object-cover rounded-xl mb-3"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/rooms/SimpleMap.tsx",
                                                                    lineNumber: 104,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                                                    className: "font-bold text-bnb-cream text-sm mb-1",
                                                                    children: room.name
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/rooms/SimpleMap.tsx",
                                                                    lineNumber: 110,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                    className: "text-bnb-accent font-bold text-xs mb-3",
                                                                    children: [
                                                                        "$",
                                                                        room.price_per_night,
                                                                        " / night"
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/src/components/rooms/SimpleMap.tsx",
                                                                    lineNumber: 111,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                                                    href: `/rooms/${room.id}`,
                                                                    className: "block w-full py-2 bg-bnb-accent text-bnb-cream text-center rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-bnb-accent/90 transition-colors",
                                                                    children: "View Details"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/rooms/SimpleMap.tsx",
                                                                    lineNumber: 112,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/components/rooms/SimpleMap.tsx",
                                                            lineNumber: 102,
                                                            columnNumber: 21
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/rooms/SimpleMap.tsx",
                                                        lineNumber: 101,
                                                        columnNumber: 19
                                                    }, this)
                                                }, room.id, false, {
                                                    fileName: "[project]/src/components/rooms/SimpleMap.tsx",
                                                    lineNumber: 96,
                                                    columnNumber: 17
                                                }, this)
                                        }["SimpleMap.useEffect.loadMapLibraries.MapComp"])
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/rooms/SimpleMap.tsx",
                                    lineNumber: 84,
                                    columnNumber: 13
                                }, this);
                            }
                        }["SimpleMap.useEffect.loadMapLibraries.MapComp"];
                        setMapComponent({
                            "SimpleMap.useEffect.loadMapLibraries": ()=>MapComp
                        }["SimpleMap.useEffect.loadMapLibraries"]);
                        setIsLoaded(true);
                    } catch (error) {
                        console.error('Failed to load map libraries:', error);
                        setHasError(true);
                    }
                }
            }["SimpleMap.useEffect.loadMapLibraries"];
            loadMapLibraries();
        }
    }["SimpleMap.useEffect"], [
        rooms
    ]);
    if (hasError) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "w-full h-full bg-bnb-dark/50 flex items-center justify-center",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "text-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-bnb-silver/40 mb-4",
                        children: "Map unavailable"
                    }, void 0, false, {
                        fileName: "[project]/src/components/rooms/SimpleMap.tsx",
                        lineNumber: 141,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        onClick: ()=>window.location.reload(),
                        className: "px-4 py-2 bg-bnb-accent text-bnb-cream rounded-lg text-sm",
                        children: "Refresh Page"
                    }, void 0, false, {
                        fileName: "[project]/src/components/rooms/SimpleMap.tsx",
                        lineNumber: 142,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/rooms/SimpleMap.tsx",
                lineNumber: 140,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/components/rooms/SimpleMap.tsx",
            lineNumber: 139,
            columnNumber: 7
        }, this);
    }
    if (!isLoaded || !MapComponent) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-bnb-silver/20 uppercase tracking-widest font-bold",
            children: "Loading map..."
        }, void 0, false, {
            fileName: "[project]/src/components/rooms/SimpleMap.tsx",
            lineNumber: 155,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(MapComponent, {}, void 0, false, {
        fileName: "[project]/src/components/rooms/SimpleMap.tsx",
        lineNumber: 161,
        columnNumber: 10
    }, this);
}
_s(SimpleMap, "KHrEwiGNUiYD4v2cMUGKai+Qf8Q=");
_c = SimpleMap;
var _c;
__turbopack_context__.k.register(_c, "SimpleMap");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/rooms/SimpleMap.tsx [app-client] (ecmascript, next/dynamic entry)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/components/rooms/SimpleMap.tsx [app-client] (ecmascript)"));
}),
]);

//# sourceMappingURL=src_components_rooms_SimpleMap_tsx_208bb42a._.js.map