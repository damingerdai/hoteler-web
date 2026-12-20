import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { RoomPage } from './room-page';
import { provideHotToastConfig } from '@ngxpert/hot-toast';

describe('Room', () => {
    let component: RoomPage;
    let fixture: ComponentFixture<RoomPage>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [RoomPage, HttpClientTestingModule],
            providers: [
                provideRouter([]),
                provideNoopAnimations(),
                provideHotToastConfig(),
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(RoomPage);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
