/* Geometry and laboratory arithmetic shared with executable numerical tests. */
(function (root) {
  const RAD=Math.PI/180,R=6371.0088,WEB_R=6378137;
  const clamp=(n,low,high)=>Math.max(low,Math.min(high,n));
  function ndvi(nir,red) {return nir+red>0 ? (nir-red)/(nir+red) : null;}
  function haversine(lat1,lon1,lat2,lon2) {
    const dLat=(lat2-lat1)*RAD,dLon=(lon2-lon1)*RAD;
    const a=Math.sin(dLat/2)**2+Math.cos(lat1*RAD)*Math.cos(lat2*RAD)*Math.sin(dLon/2)**2;
    return 2*R*Math.asin(Math.sqrt(clamp(a,0,1)));
  }
  function projection(lat,lon,mode) {
    const latitude=clamp(lat,-85,85)*RAD;
    return mode==='mercator' ? {x:WEB_R*lon*RAD,y:WEB_R*Math.log(Math.tan(Math.PI/4+latitude/2)),factor:1/Math.cos(latitude)} :
      {x:WEB_R*lon*RAD,y:WEB_R*lat*RAD,factor:null};
  }
  function terrain(x,y,height) {
    const dx=(x-0.54)/.36,dy=(y-.48)/.29;
    return 100+height*Math.exp(-(dx*dx+dy*dy)*1.6);
  }
  function terrainSlope(height,run) {
    const rise=terrain(.54,.48,height)-terrain(.54-run/1000,.48,height);
    return {rise,grade:100*rise/run};
  }
  function photo(focal,altitude,imageMm) {
    const denominator=altitude*1000/focal;
    return {denominator,groundMeters:imageMm*denominator/1000};
  }
  function climate(warming,rainScale) {
    const temp=[5,6,9,13,17,21,24,23,19,14,9,6].map(t=>t+warming);
    const rain=[45,46,61,70,92,108,117,104,79,66,58,49].map(v=>Math.round(v*rainScale));
    return {temp,rain,total:rain.reduce((a,b)=>a+b,0),range:Math.max(...temp)-Math.min(...temp)};
  }
  root.GeoCalc={RAD,R,WEB_R,ndvi,haversine,projection,terrain,terrainSlope,photo,climate};
})(globalThis);
