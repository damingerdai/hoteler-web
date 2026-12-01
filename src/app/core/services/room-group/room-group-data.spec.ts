import { TestBed } from '@angular/core/testing';
import { RoomGroupData } from './room-group-data';

describe('RoomGroupData', () => {
    let service: RoomGroupData;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(RoomGroupData);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });
});
