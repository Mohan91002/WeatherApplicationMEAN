import { MapFocusService } from './map-focus.service';

describe('MapFocusService', () => {
  it('starts with no focus, sets it, and clears it', () => {
    const service = new MapFocusService();
    expect(service.focus()).toBeNull();

    service.focusOn(20, 77, 'New Delhi');
    expect(service.focus()).toEqual({ lat: 20, lon: 77, label: 'New Delhi' });

    service.clear();
    expect(service.focus()).toBeNull();
  });
});
