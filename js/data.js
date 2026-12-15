/* ===== DATOS: edita aquí ===== */
const TOTAL = 880;            // bote final de la temporada
const JORNADAS_LIGA = 38;
const CUOTA = 5;              // € al mes

// Jornadas: "nombre,euros,puntos;..." en orden de clasificación. Vacío = pendiente.
const RAW = {
1:"Diego,0,126;Pepe,0,106;Pablo Rubio,0,79;Joaquin,0,78;Montoto,0,72;Carlos,1,70;Antonio,1,61;Luis,2,53;Pablo Blanco,3,51;Elías,3,44",
2:"Joaquin,0,95;Pablo Blanco,0,85;Antonio,0,58;Elías,0,58;Montoto,0,57;Diego,1,46;Carlos,1,41;Pablo Rubio,2.5,40;Pepe,2.5,40;Luis,3,39",
3:"Joaquin,0,99;Montoto,0,94;Carlos,0,91;Luis,0,89;Antonio,0,84;Pepe,1,80;Diego,1,79;Pablo Blanco,2,68;Pablo Rubio,3,65;Elías,3,65",
4:"Pablo Rubio,0,81;Montoto,0,74;Antonio,0,74;Elías,0,73;Pablo Blanco,0,73;Joaquin,1,58;Carlos,1,51;Pepe,2,49;Diego,3,41;Luis,3,30",
5:"Luis,0,111;Diego,0,107;Carlos,0,99;Pablo Rubio,0,97;Antonio,0,94;Montoto,1,86;Joaquin,1,81;Pepe,2,71;Pablo Blanco,3,62;Elías,3,61",
6:"Carlos,0,113;Montoto,0,108;Diego,0,102;Pablo Blanco,0,88;Pepe,0,84;Antonio,1,80;Luis,1,76;Pablo Rubio,2,69;Elías,3,61;Joaquin,3,61",
7:"Pablo Blanco,0,115;Diego,0,102;Carlos,0,100;Antonio,0,96;Montoto,0,88;Pepe,1,87;Joaquin,1,86;Pablo Rubio,2,82;Elías,3,73;Luis,3,48",
8:"",
9:"Luis,0,93;Pablo Rubio,0,91;Montoto,0,78;Pepe,0,70;Elías,0,67;Pablo Blanco,1,67;Diego,1,66;Antonio,2,64;Carlos,3,49;Joaquin,3,33",
10:"Luis,0,106;Pepe,0,96;Montoto,0,89;Diego,0,85;Elías,0,83;Antonio,1,71;Pablo Rubio,1,70;Joaquin,2,66;Pablo Blanco,3,63;Carlos,3,36",
11:"Montoto,0,107;Pablo Rubio,0,105;Joaquin,0,103;Diego,0,101;Carlos,0,96;Luis,1,86;Pablo Blanco,1,76;Pepe,2,65;Antonio,3,63;Elías,3,59",
12:"Joaquin,0,101;Pablo Blanco,0,88;Pablo Rubio,0,86;Antonio,0,82;Montoto,0,82;Luis,1,82;Pepe,1,69;Diego,2,67;Carlos,3,60;Elías,3,58",
13:"Montoto,0,101;Luis,0,97;Pablo Rubio,0,89;Elías,0,75;Diego,0,74;Pepe,1,70;Carlos,1,64;Pablo Blanco,2,59;Antonio,3,52;Joaquin,3,50",
14:"Elías,0,103;Montoto,0,96;Joaquin,0,95;Diego,0,92;Luis,0,90;Pablo Rubio,1,85;Antonio,1,85;Pepe,2,84;Pablo Blanco,3,72;Carlos,3,60",
15:"Antonio,0,91;Carlos,0,86;Diego,0,85;Elías,0,84;Joaquin,0.5,81;Montoto,0.5,81;Pablo Rubio,1,77;Pepe,2,45;Pablo Blanco,3,41;Luis,3,36",
16:"Montoto,0,103;Pablo Rubio,0,95;Joaquin,0,94;Pablo Blanco,0,93;Diego,0,81;Elías,1,78;Pepe,1,77;Antonio,2,75;Carlos,3,70;Luis,3,68"
};

// Multas NO pagadas todavía (rojo en el documento): jornada -> jugadores
const MULTAS_SIN_PAGAR = {
6:["Luis"],
9:["Carlos"],
10:["Antonio","Carlos"],
11:["Luis"],
12:["Luis","Carlos"],
13:["Carlos"],
14:["Pablo Rubio","Antonio", "Carlos"],
15:["Montoto","Pablo Rubio","Pepe","Luis"],
16:["Elias", "Pepe", "Antonio", "Carlos", "Luis"]
};

// Cuotas mensuales: [mes, jugadores que NO han pagado]
const TODOS = ["Diego","Pepe","Pablo Rubio","Joaquin","Montoto","Carlos","Antonio","Luis","Pablo Blanco","Elías"];
const sinPagar = (...pagaron) => TODOS.filter(n => !pagaron.includes(n));
const MESES = [
 ["Agosto", []],
 ["Septiembre", []],
 ["Octubre", ["Carlos","Montoto","Luis"]],
 ["Noviembre", sinPagar("Antonio","Diego","Pablo Rubio","Pepe","Elías", "Joaquin","Pablo Blanco")],
 ["Diciembre", sinPagar("Diego","Pepe","Elías", "Joaquin","Pablo Blanco")]
];
