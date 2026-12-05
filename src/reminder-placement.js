function placeReminderBubble(pet, requestedSize, workArea) {
  const margin = 8;
  const gap = 12;
  const width = Math.min(requestedSize.width, Math.max(1, workArea.width - margin * 2));
  const height = Math.min(requestedSize.height, Math.max(1, workArea.height - margin * 2));
  const left = workArea.x + margin;
  const top = workArea.y + margin;
  const right = workArea.x + workArea.width - margin;
  const bottom = workArea.y + workArea.height - margin;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const candidates = [
    {side:'top',x:pet.x+(pet.width-width)/2,y:pet.y-height-gap},
    {side:'bottom',x:pet.x+(pet.width-width)/2,y:pet.y+pet.height+gap},
    {side:'right',x:pet.x+pet.width+gap,y:pet.y+(pet.height-height)/2},
    {side:'left',x:pet.x-width-gap,y:pet.y+(pet.height-height)/2}
  ];
  const fits = candidate => candidate.x >= left && candidate.y >= top && candidate.x+width <= right && candidate.y+height <= bottom;
  let chosen = candidates.find(fits);
  if (!chosen) {
    // At corners, slide along the chosen edge before considering overlap.
    chosen = candidates.map(candidate => ['top','bottom'].includes(candidate.side)
      ? {...candidate,x:clamp(candidate.x,left,right-width)}
      : {...candidate,y:clamp(candidate.y,top,bottom-height)}).find(fits);
  }
  if (!chosen) {
    const freeSpace = {top:pet.y-top,bottom:bottom-pet.y-pet.height,left:pet.x-left,right:right-pet.x-pet.width};
    chosen = candidates.sort((a,b) => freeSpace[b.side]-freeSpace[a.side])[0];
  }
  return {side:chosen.side,x:Math.round(clamp(chosen.x,left,right-width)),y:Math.round(clamp(chosen.y,top,bottom-height)),width:Math.round(width),height:Math.round(height)};
}

module.exports = {placeReminderBubble};
