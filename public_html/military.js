// -*- mode: javascript; indent-tabs-mode: nil; c-basic-offset: 8 -*-
"use strict";

// ---------------------------------------------------------------------------
// SkyAware military aircraft detection
//
// An aircraft counts as military when either:
//   1. its ICAO 24-bit address falls in a block allocated to military
//      operators (list below), or
//   2. its callsign starts with a known military prefix followed by a digit
//      (e.g. RCH123, PAT45, SPAR19).
//
// The address ranges come from the tar1090-db project's ranges.js
// (https://github.com/wiedehopf/tar1090-db, db/ranges.js, Dec 2026).
// Refresh them from there now and then; allocations change slowly.
// ---------------------------------------------------------------------------

// [first, last] ICAO hex addresses, inclusive
var MilitaryIcaoRanges = [
        ["adf7c8", "afffff"],   // United States
        ["010070", "01008f"],   // Egypt
        ["0a4000", "0a4fff"],   // Algeria
        ["33ff00", "33ffff"],   // Italy
        ["350000", "37ffff"],   // Spain
        ["3aa000", "3affff"],   // France
        ["3b7000", "3bffff"],   // France
        ["3ea000", "3ebfff"],   // Germany
        ["3f4000", "3fbfff"],   // Germany
        ["400000", "40003f"],   // United Kingdom
        ["43c000", "43cfff"],   // United Kingdom
        ["444000", "446fff"],   // Austria
        ["44f000", "44ffff"],   // Belgium
        ["457000", "457fff"],   // Bulgaria
        ["45f400", "45f4ff"],   // Denmark
        ["468000", "4683ff"],   // Greece
        ["473c00", "473c0f"],   // Hungary
        ["478100", "4781ff"],   // Norway
        ["480000", "480fff"],   // Netherlands
        ["48d800", "48d87f"],   // Poland
        ["497c00", "497cff"],   // Portugal
        ["498420", "49842f"],   // Czech Republic
        ["4b7000", "4b7fff"],   // Switzerland
        ["4b8200", "4b82ff"],   // Turkey
        ["70c070", "70c07f"],   // Oman
        ["710258", "71028f"],   // Saudi Arabia
        ["710380", "71039f"],   // Saudi Arabia
        ["738a00", "738aff"],   // Israel
        ["7cf800", "7cfaff"],   // Australia
        ["800200", "8002ff"],   // India
        ["c20000", "c3ffff"],   // Canada
        ["e40000", "e41fff"]    // Brazil
];

// Callsign prefixes; a match needs a digit straight after the prefix, which
// keeps airline callsigns that share the letters from matching.
var MilitaryCallsignPrefixes = [
        "RCH",    // USAF Air Mobility Command ("Reach")
        "PAT",    // US Army priority air transport
        "SAM",    // USAF Special Air Mission
        "SPAR",   // USAF special air resources
        "EXEC",   // US executive transport
        "VENUS",  // USAF 99th Airlift Squadron
        "CNV",    // US Navy ("Convoy")
        "VV",     // US Navy fleet logistics
        "EVAC",   // aeromedical evacuation
        "ARMY",
        "NAVY",
        "AF1", "AF2",   // Air Force One / Two
        "RRR",    // Royal Air Force ("Ascot")
        "GAF",    // German Air Force
        "CFC",    // Royal Canadian Air Force
        "NATO"
];

// Map marker outline colour for military aircraft (the fill keeps its
// normal altitude colour)
var MilitaryOutlineColor = '#FF0000';

// --- internals --------------------------------------------------------------

var MilitaryRangesNumeric = MilitaryIcaoRanges.map(function(r) {
        return [parseInt(r[0], 16), parseInt(r[1], 16)];
});

var MilitaryCallsignRegex = new RegExp('^(' + MilitaryCallsignPrefixes.join('|') + ')[0-9]');

function isMilitaryIcao(icao) {
        // '~' marks a non-ICAO (anonymous / TIS-B) address
        if (typeof icao !== 'string' || icao.charAt(0) === '~')
                return false;

        var n = parseInt(icao, 16);
        if (isNaN(n))
                return false;

        for (var i = 0; i < MilitaryRangesNumeric.length; ++i) {
                if (n >= MilitaryRangesNumeric[i][0] && n <= MilitaryRangesNumeric[i][1])
                        return true;
        }
        return false;
}

function isMilitaryCallsign(flight) {
        if (typeof flight !== 'string')
                return false;
        return MilitaryCallsignRegex.test(flight.trim().toUpperCase());
}

function isMilitaryAircraft(plane) {
        // the address never changes, so cache that half of the test
        if (plane.militaryIcao === undefined)
                plane.militaryIcao = isMilitaryIcao(plane.icao);

        return plane.militaryIcao || isMilitaryCallsign(plane.flight);
}
