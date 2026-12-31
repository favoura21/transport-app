// SAMPLE DATA: locations are approximate, fares and times are made up. Replace in part 3.
const STOPS={ologuneru:["Ologuneru",7.4340,3.8390],eleyele:["Eleyele",7.4210,3.8650],jericho:["Jericho",7.4010,3.8690],dugbe:["Dugbe",7.3870,3.8790],mokola:["Mokola",7.4020,3.8900],sango:["Sango",7.4260,3.8960],poly:["Poly gate",7.4395,3.9010],ui:["UI",7.4433,3.9030],samonda:["Samonda",7.4290,3.9080],bodija:["Bodija",7.4180,3.9110],secretariat:["Secretariat",7.4050,3.9080],gate:["Gate",7.3990,3.9230],ringroad:["Ring Road",7.3620,3.8720],challenge:["Challenge",7.3450,3.8780],tollgate:["Toll Gate",7.3290,3.8760]};
const ROUTES=[
{name:"Ologuneru to Jericho",color:"#534AB7",stops:["ologuneru","eleyele","jericho"],fares:{Bus:400,Micra:600,Keke:700}},
{name:"Dugbe to Jericho",color:"#0F6E56",stops:["dugbe","eleyele","jericho"],fares:{Bus:300,Micra:500,Keke:600}},
{name:"Mokola to UI",color:"#C8501F",stops:["mokola","sango","poly","ui"],fares:{Bus:300,Micra:500,Keke:600}},
{name:"UI to Secretariat",color:"#185FA5",stops:['ui', 'samonda', 'bodija', 'secretariat'],fares:{Bus:300,Micra:500,Keke:700}},
{name:"Secretariat to Gate",color:"#8A3410",stops:['secretariat', 'gate'],fares:{Bus:300,Micra:500,Keke:700}},
{name:"Mokola to Dugbe",color:"#534AB7",stops:['mokola', 'dugbe'],fares:{Bus:300,Micra:500,Keke:700}},
{name:"Dugbe to Toll Gate",color:"#0F6E56",stops:['dugbe', 'ringroad', 'challenge', 'tollgate'],fares:{Bus:300,Micra:500,Keke:700}}];
